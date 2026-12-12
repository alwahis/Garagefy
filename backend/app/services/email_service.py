import base64
import logging
import os
import re
from typing import Any, Dict, List, Optional

import aiohttp
from dotenv import load_dotenv

load_dotenv()


class EmailService:
    """Outbound email service powered by Resend HTTPS API (compatible with Render Free Tier)."""

    RESEND_API_URL = "https://api.resend.com/emails"

    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.api_key = os.getenv("RESEND_API_KEY", "").strip()
        self.user_email = os.getenv("EMAIL_ADDRESS", "info@garagefy.app").strip()
        self.sender_name = os.getenv("EMAIL_SENDER_NAME", "Garagefy Quote Service").strip()

        if not self.api_key:
            self.logger.warning("RESEND_API_KEY is not set; outbound emails will fail until configured.")
        else:
            self.logger.info(f"Initialized Resend EmailService for {self.user_email}")

    async def send_email_detailed(
        self,
        to_emails: List[str],
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        cc_emails: Optional[List[str]] = None,
        bcc_emails: Optional[List[str]] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """Send an email via Resend HTTPS API and return detailed status dict."""
        api_key = os.getenv("RESEND_API_KEY", self.api_key).strip()
        user_email = os.getenv("EMAIL_ADDRESS", self.user_email).strip() or "info@garagefy.app"

        if not api_key:
            err = "Missing RESEND_API_KEY environment variable"
            self.logger.error(err)
            return {"success": False, "error": err}

        if not text_content:
            text_content = re.sub(r"<[^>]+>", "", html_content or "")

        payload: Dict[str, Any] = {
            "from": f"{self.sender_name} <{user_email}>",
            "to": to_emails,
            "reply_to": user_email,
            "subject": subject,
            "html": html_content,
            "text": text_content,
            "headers": {
                "X-Auto-Response-Suppress": "OOF, AutoReply",
                "X-Entity-ID": "garagefy-quote-request",
            },
        }

        if cc_emails:
            payload["cc"] = cc_emails
        if bcc_emails:
            payload["bcc"] = bcc_emails

        if attachments:
            formatted_attachments = []
            for att in attachments:
                raw_content = att.get("content", b"")
                if isinstance(raw_content, (bytes, bytearray)):
                    b64_content = base64.b64encode(raw_content).decode("utf-8")
                else:
                    b64_content = str(raw_content)
                item: Dict[str, Any] = {
                    "filename": att.get("filename", "attachment"),
                    "content": b64_content,
                }
                if att.get("content_type"):
                    item["contentType"] = att["content_type"]
                formatted_attachments.append(item)
            payload["attachments"] = formatted_attachments

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }

        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.post(self.RESEND_API_URL, headers=headers, json=payload) as response:
                    resp_text = await response.text()
                    if response.status in (200, 201):
                        data = await response.json() if resp_text else {}
                        email_id = data.get("id")
                        self.logger.info(f"Email sent via Resend (id={email_id}) to {', '.join(to_emails)}")
                        return {"success": True, "id": email_id}
                    err = f"Resend API error {response.status}: {resp_text}"
                    self.logger.error(err)
                    return {"success": False, "error": err, "status_code": response.status}
        except Exception as e:
            err = f"Error sending email via Resend: {str(e)}"
            self.logger.error(err, exc_info=True)
            return {"success": False, "error": err}

    async def send_email(
        self,
        to_emails: List[str],
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        cc_emails: Optional[List[str]] = None,
        bcc_emails: Optional[List[str]] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
    ) -> bool:
        result = await self.send_email_detailed(
            to_emails=to_emails,
            subject=subject,
            html_content=html_content,
            text_content=text_content,
            cc_emails=cc_emails,
            bcc_emails=bcc_emails,
            attachments=attachments,
        )
        return bool(result.get("success"))


_email_service_instance = None


def get_email_service():
    global _email_service_instance
    if _email_service_instance is None:
        _email_service_instance = EmailService()
    return _email_service_instance


class EmailServiceProxy:
    def __getattr__(self, name):
        return getattr(get_email_service(), name)


email_service = EmailServiceProxy()
