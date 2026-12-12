import email.utils
import logging
import os
import re
from collections import deque
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import aiohttp

from .baserow_service import baserow_service as airtable_service

logger = logging.getLogger(__name__)


class EmailMonitorService:
    """Service for monitoring incoming emails via Resend Receiving HTTPS API and processing garage responses"""

    RESEND_RECEIVING_URL = "https://api.resend.com/emails/receiving"
    MAX_PROCESSED_CACHE = 5000

    def __init__(self):
        self.email_address = os.getenv("EMAIL_ADDRESS", "info@garagefy.app").strip()
        self.airtable = airtable_service
        self._processed_email_ids: set = set()
        self._processed_email_order: deque = deque()

    def _mark_processed(self, email_id: str) -> None:
        if not email_id or email_id in self._processed_email_ids:
            return
        while len(self._processed_email_ids) >= self.MAX_PROCESSED_CACHE and self._processed_email_order:
            oldest = self._processed_email_order.popleft()
            self._processed_email_ids.discard(oldest)
        self._processed_email_ids.add(email_id)
        self._processed_email_order.append(email_id)

    async def list_recent_received_emails(self, limit: int = 10) -> Dict[str, Any]:
        """List recent received emails from Resend Inbound Receiving API with sanitized metadata."""
        api_key = os.getenv("RESEND_API_KEY", "").strip()
        if not api_key:
            return {
                "success": False,
                "error": "Missing RESEND_API_KEY environment variable",
                "count": 0,
                "emails": [],
            }

        clamped_limit = max(1, min(int(limit), 100))
        headers = {"Authorization": f"Bearer {api_key}"}

        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.get(
                    f"{self.RESEND_RECEIVING_URL}?limit={clamped_limit}",
                    headers=headers,
                ) as response:
                    resp_text = await response.text()
                    if response.status != 200:
                        return {
                            "success": False,
                            "error": f"Resend receiving API error {response.status}: {resp_text}",
                            "count": 0,
                            "emails": [],
                        }
                    payload = await response.json() if resp_text else {}

            items = payload.get("data", []) if isinstance(payload, dict) else []
            sanitized: List[Dict[str, Any]] = []
            self_addr = (os.getenv("EMAIL_ADDRESS", self.email_address) or "info@garagefy.app").strip().lower()

            for item in items:
                if not isinstance(item, dict):
                    continue
                raw_from = item.get("from", "") or ""
                _, parsed_from = email.utils.parseaddr(raw_from)
                addr = (parsed_from or raw_from).strip().lower()
                from_domain = addr.split("@", 1)[1] if "@" in addr else ""
                sanitized.append({
                    "id": item.get("id"),
                    "created_at": item.get("created_at"),
                    "from_domain": from_domain,
                    "is_self_test": bool(addr and addr == self_addr),
                    "to": item.get("to"),
                    "subject": item.get("subject"),
                    "has_attachments": bool(item.get("attachments")),
                })

            return {
                "success": True,
                "count": len(sanitized),
                "emails": sanitized,
            }
        except Exception as e:
            logger.error(f"Error listing recent received emails: {str(e)}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "count": 0,
                "emails": [],
            }

    async def process_resend_email_by_id(self, email_id: str, mark_as_read: bool = False) -> Dict[str, Any]:
        """Fetch a single received email from Resend by ID, extract VIN, and store in Baserow."""
        api_key = os.getenv("RESEND_API_KEY", "").strip()
        if not api_key:
            return {"processed": False, "error": "Missing RESEND_API_KEY environment variable"}

        if not email_id:
            return {"processed": False, "error": "Missing email_id"}

        if mark_as_read and email_id in self._processed_email_ids:
            return {"processed": False, "skipped_reason": "already_processed"}

        headers = {"Authorization": f"Bearer {api_key}"}

        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.get(f"{self.RESEND_RECEIVING_URL}/{email_id}", headers=headers) as response:
                    resp_text = await response.text()
                    if response.status != 200:
                        err = f"Resend receiving API error {response.status}: {resp_text}"
                        logger.error(err)
                        return {"processed": False, "error": err}
                    detail = await response.json() if resp_text else {}

            if isinstance(detail, dict) and isinstance(detail.get("data"), dict) and "subject" not in detail:
                detail = detail["data"]

            raw_from = detail.get("from", "") or ""
            _, clean_from = email.utils.parseaddr(raw_from)
            from_email = (clean_from or raw_from).strip().lower()

            subject = detail.get("subject") or ""
            text_body = detail.get("text") or ""
            html_body = detail.get("html") or ""
            body = text_body.strip() or re.sub(r"<[^>]+>", " ", html_body).strip()
            received_at = detail.get("created_at") or datetime.now(timezone.utc).isoformat()
            attachment_names = [
                a.get("filename", "attachment")
                for a in (detail.get("attachments") or [])
                if isinstance(a, dict)
            ]

            if not body:
                logger.info(f"Skipping Resend email {email_id} from {from_email}: empty body")
                if mark_as_read:
                    self._mark_processed(email_id)
                return {"processed": False, "skipped_reason": "empty_body"}

            # 4-step VIN lookup
            request_id = self._extract_request_id_from_subject(subject)
            if not request_id:
                request_id = self._extract_request_id_from_subject(body)

            vin = self._get_vin_from_request_id(request_id) if request_id else None
            if not vin:
                vin = self._extract_vin_from_text(subject)
            if not vin:
                vin = self._extract_vin_from_text(body)

            if not vin:
                logger.info(f"Skipping non-quote email {email_id} without VIN (subject={subject[:80]!r})")
                if mark_as_read:
                    self._mark_processed(email_id)
                return {"processed": False, "skipped_reason": "no_vin"}

            email_data = {
                "from_email": from_email,
                "subject": subject,
                "body": body,
                "received_at": received_at,
                "attachments": attachment_names,
            }

            logger.info(f"Storing Resend email {email_id} with VIN={vin}, from={from_email}")
            store_res = self.airtable.store_received_email(email_data, vin)

            if store_res and store_res.get("success", False):
                if mark_as_read:
                    self._mark_processed(email_id)
                return {"processed": True, "vin": vin}

            err_msg = str(store_res.get("error", "Failed to store email")) if store_res else "Failed to store email"
            if "duplicate" in err_msg.lower() or "already" in err_msg.lower():
                if mark_as_read:
                    self._mark_processed(email_id)
                return {"processed": False, "skipped_reason": "duplicate"}

            logger.warning(f"Failed to store Resend email {email_id}: {err_msg}")
            return {"processed": False, "error": err_msg}

        except Exception as e:
            logger.error(f"Error processing Resend email {email_id}: {str(e)}", exc_info=True)
            return {"processed": False, "error": str(e)}

    async def check_and_process_new_emails(self, mark_as_read: bool = False) -> Dict[str, Any]:
        """Check Resend Inbound Receiving API for new emails and process garage responses."""
        api_key = os.getenv("RESEND_API_KEY", "").strip()
        if not api_key:
            return {
                "success": False,
                "error": "Missing RESEND_API_KEY environment variable",
                "emails_processed": 0,
            }

        headers = {"Authorization": f"Bearer {api_key}"}

        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.get(f"{self.RESEND_RECEIVING_URL}?limit=25", headers=headers) as response:
                    resp_text = await response.text()
                    if response.status != 200:
                        err = f"Resend receiving API error {response.status}: {resp_text}"
                        logger.error(err)
                        return {
                            "success": False,
                            "error": err,
                            "emails_processed": 0,
                        }
                    payload = await response.json() if resp_text else {}

            items = payload.get("data", []) if isinstance(payload, dict) else []
            if not items:
                return {
                    "success": True,
                    "emails_processed": 0,
                    "total_found": 0,
                    "errors": [],
                }

            cutoff = datetime.now(timezone.utc) - timedelta(days=7)
            candidates: List[Dict[str, Any]] = []

            for item in items:
                if not isinstance(item, dict):
                    continue
                item_id = item.get("id")
                if not item_id:
                    continue
                if mark_as_read and item_id in self._processed_email_ids:
                    continue

                created_at_str = item.get("created_at")
                if created_at_str:
                    try:
                        created_dt = datetime.fromisoformat(str(created_at_str).replace("Z", "+00:00"))
                        if created_dt.tzinfo is None:
                            created_dt = created_dt.replace(tzinfo=timezone.utc)
                        if created_dt < cutoff:
                            if mark_as_read:
                                self._mark_processed(item_id)
                            continue
                    except Exception as parse_err:
                        logger.debug(f"Could not parse created_at for {item_id}: {str(parse_err)}")

                candidates.append(item)

            processed_count = 0
            errors: List[str] = []

            for item in candidates:
                res = await self.process_resend_email_by_id(item["id"], mark_as_read=mark_as_read)
                if res.get("processed"):
                    processed_count += 1
                elif res.get("error"):
                    errors.append(res["error"])

            result: Dict[str, Any] = {
                "success": True,
                "emails_processed": processed_count,
                "total_found": len(items),
                "errors": errors,
            }

            if processed_count > 0:
                logger.info(f"Processed {processed_count} new email(s), triggering immediate customer response check...")
                try:
                    from .customer_response_service import customer_response_service

                    response_result = await customer_response_service.check_and_send_customer_responses()
                    result["customer_responses_sent"] = response_result.get("responses_sent", 0)
                    logger.info(
                        f"Customer response check completed: {response_result.get('responses_sent', 0)} response(s) sent"
                    )
                except Exception as e:
                    logger.error(f"Error triggering customer response: {str(e)}", exc_info=True)

            return result

        except Exception as e:
            logger.error(f"Error checking emails via Resend: {str(e)}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "emails_processed": 0,
            }

    def _extract_request_id_from_subject(self, subject: str) -> Optional[str]:
        """Extract Request ID from email subject (format: Ref: req_XXXXX or in body)"""
        patterns = [
            r'(?:Ref:|Référence:|Reference\s+ID)[\s:]*?(req_[a-zA-Z0-9_]+)',
            r'req_[a-zA-Z0-9_]+'
        ]

        for pattern in patterns:
            match = re.search(pattern, subject, re.IGNORECASE)
            if match:
                if match.lastindex and match.lastindex >= 1:
                    request_id = match.group(1)
                else:
                    request_id = match.group(0)

                if request_id and 'req_' in request_id:
                    return request_id

        return None

    def _get_vin_from_request_id(self, request_id: str) -> Optional[str]:
        """Look up VIN from Customer details table using Request ID"""
        try:
            customer_records = self.airtable.get_records('Customer details')
            timestamp_match = re.search(r'req_(\d+)_', request_id)

            if timestamp_match:
                timestamp_ms = int(timestamp_match.group(1))

                for record in customer_records:
                    fields = record.get('fields', {})
                    date_str = None
                    vin = None

                    for key, value in fields.items():
                        if value and isinstance(value, str):
                            if 'T' in value and ('+' in value or 'Z' in value):
                                date_str = value
                            if len(value) == 17 and value.isalnum():
                                vin = value

                    if date_str and vin:
                        try:
                            record_date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                            record_timestamp_ms = int(record_date.timestamp() * 1000)
                            if abs(record_timestamp_ms - timestamp_ms) < 2000:
                                logger.info(f"Matched request {request_id} to VIN {vin}")
                                return vin
                        except Exception as e:
                            logger.debug(f"Error parsing date for record: {str(e)}")
                            continue

            logger.warning(f"Could not find VIN for request ID: {request_id}")
            return None

        except Exception as e:
            logger.error(f"Error looking up VIN from request ID: {str(e)}", exc_info=True)
            return None

    def _extract_vin_from_text(self, text: str) -> Optional[str]:
        """Try to extract VIN from text using regex"""
        vin_pattern = r'\b[A-HJ-NPR-Z0-9]{17}\b'
        matches = re.findall(vin_pattern, text.upper())
        if matches:
            logger.info(f"Found VIN matches: {matches}")
            return matches[0]

        vin_label_pattern = r'(?:VIN|Vin|vin)[\s:]*([A-HJ-NPR-Z0-9]{17})'
        label_matches = re.findall(vin_label_pattern, text.upper())
        if label_matches:
            logger.info(f"Found VIN via label pattern: {label_matches}")
            return label_matches[0]

        permissive_pattern = r'\b([A-Za-z0-9]{17})\b'
        permissive_matches = re.findall(permissive_pattern, text)
        for match in permissive_matches:
            if not match.isdigit() and not match.isalpha():
                logger.info(f"Found VIN via permissive pattern: {match.upper()}")
                return match.upper()

        logger.warning(f"No VIN found in text (searched {len(text)} chars)")
        return None


# Singleton instance
email_monitor_service = EmailMonitorService()
