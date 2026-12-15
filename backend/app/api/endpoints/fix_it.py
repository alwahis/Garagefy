from fastapi import APIRouter, HTTPException, status, BackgroundTasks, Depends
from typing import Dict, Any, List, Optional, Tuple
from pydantic import BaseModel
import logging
import os
import re
import time
import unicodedata
from ...services.email_monitor_service import email_monitor_service
from ...services.customer_response_service import customer_response_service
from ...services.scheduler_service import scheduler_service
from ...services.email_service import email_service
from ...core.auth import require_admin_api_key

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/fix-it/check-emails", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def check_emails(background_tasks: BackgroundTasks) -> Dict[str, Any]:
    """
    Check inbox for new emails from garages and save to Baserow

    This endpoint triggers the email monitoring service to:
    1. Connect to info@garagefy.app inbox
    2. Fetch unread emails
    3. Extract quote information
    4. Analyze attachments with DeepSeek if present
    5. Save to 'Received Email' table in Baserow
    """
    try:
        logger.info("Starting email check process")

        # Run in background to avoid timeout
        result = await email_monitor_service.check_and_process_new_emails(mark_as_read=True)

        if result.get('success'):
            logger.info(f"Email check completed: {result.get('emails_processed', 0)} emails processed")
            return {
                'success': True,
                'message': f"Processed {result.get('emails_processed', 0)} new emails",
                'details': result
            }
        else:
            logger.error(f"Email check failed: {result.get('error', 'Unknown error')}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to check emails"
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in check_emails endpoint: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while checking emails"
        )

@router.post("/fix-it/send-customer-responses", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def send_customer_responses() -> Dict[str, Any]:
    """
    Check for customers ready to receive compiled quotes and send responses

    This endpoint triggers the customer response service to:
    1. Check all customers in Customer details table
    2. Identify customers who are ready (all quotes received OR 2 business days passed)
    3. Compile quotes from Received email table
    4. Get garage details from Fix it table
    5. Send email with quote table to customer
    """
    try:
        logger.info("Starting customer response process")

        result = await customer_response_service.check_and_send_customer_responses()

        if result.get('success'):
            logger.info(f"Customer response process completed: {result.get('responses_sent', 0)} responses sent")
            return {
                'success': True,
                'message': f"Sent {result.get('responses_sent', 0)} customer responses",
                'details': result
            }
        else:
            logger.error(f"Customer response process failed: {result.get('error', 'Unknown error')}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to send customer responses"
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in send_customer_responses endpoint: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while sending customer responses"
        )

@router.get("/fix-it/status", response_model=Dict[str, Any])
async def get_fix_it_status() -> Dict[str, Any]:
    """Get the status of the Fix it service"""
    try:
        return {
            'success': True,
            'status': 'operational',
            'message': 'Fix it service is running',
        }
    except Exception as e:
        logger.error(f"Error getting status: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

@router.get("/fix-it/test-garages", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def test_garages() -> Dict[str, Any]:
    """Test endpoint to check if garages are accessible in Baserow"""
    try:
        from ...services.baserow_service import baserow_service as airtable_service

        logger.info("🧪 TEST: Fetching garages from Baserow...")
        garages = airtable_service.get_fix_it_garages()

        garage_list = []
        for garage in garages:
            garage_list.append({
                'id': garage.get('id'),
                'name': garage.get('name'),
                'email': garage.get('email'),
                'has_valid_email': bool(garage.get('email') and '@' in garage.get('email'))
            })

        return {
            'success': True,
            'total_garages': len(garages),
            'garages': garage_list,
            'message': f"Found {len(garages)} garage(s) in Fix it table"
        }
    except Exception as e:
        logger.error(f"Error testing garages: {str(e)}", exc_info=True)
        return {
            'success': False,
            'error': str(e),
            'total_garages': 0,
            'garages': [],
            'message': 'Failed to fetch garages from Baserow'
        }


class GarageImport(BaseModel):
    name: str
    email: str
    address: Optional[str] = ""
    phone: Optional[str] = ""
    website: Optional[str] = ""
    reviews: Optional[str] = ""
    specialties: Optional[str] = ""


@router.post("/fix-it/garages/import", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def import_garages(garages: List[GarageImport]) -> Dict[str, Any]:
    """Admin: bulk-add garages to the Baserow 'Fix it' table, skipping duplicates by email or name."""
    from ...services.baserow_service import baserow_service as airtable_service
    existing = airtable_service.get_fix_it_garages()
    seen_emails = {(g.get('email') or '').strip().lower() for g in existing}
    seen_names = {(g.get('name') or '').strip().lower() for g in existing}
    results = []
    for g in garages:
        email = g.email.strip().lower()
        name = g.name.strip()
        if not email or '@' not in email:
            results.append({'name': name, 'status': 'skipped', 'reason': 'invalid email'})
            continue
        if email in seen_emails or name.lower() in seen_names:
            results.append({'name': name, 'status': 'skipped', 'reason': 'duplicate'})
            continue
        row = {
            'field_6389820': name,
            'field_6389821': g.address or '',
            'field_6389822': g.phone or '',
            'field_6389823': email,
            'field_6389824': g.website or '',
            'field_6389825': g.reviews or '',
            'field_6389826': g.specialties or '',
        }
        try:
            airtable_service.create_record('Fix it', row)
            results.append({'name': name, 'status': 'added'})
            seen_emails.add(email)
            seen_names.add(name.lower())
        except Exception as e:
            results.append({'name': name, 'status': 'error', 'reason': str(e)[:200]})
    _invalidate_garages_cache()
    return {
        'success': True,
        'added': sum(r['status'] == 'added' for r in results),
        'skipped': sum(r['status'] == 'skipped' for r in results),
        'errors': sum(r['status'] == 'error' for r in results),
        'results': results,
    }


class TestEmailRequest(BaseModel):
    to_email: Optional[str] = None
    subject: Optional[str] = "Garagefy Resend Email Verification"


@router.post("/fix-it/test-email", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def test_outbound_email(req: Optional[TestEmailRequest] = None) -> Dict[str, Any]:
    """Admin: send a test outbound email via Resend HTTPS API."""
    payload = req or TestEmailRequest()
    from_email = os.getenv("EMAIL_ADDRESS", "info@garagefy.app").strip() or "info@garagefy.app"
    target_email = (payload.to_email or from_email).strip()
    subject = (payload.subject or "Garagefy Resend Email Verification").strip()
    result = await email_service.send_email_detailed(
        to_emails=[target_email],
        subject=subject,
        html_content="<p>Garagefy outbound + inbound email verification test.</p>",
    )
    return {
        "success": bool(result.get("success")),
        "from_email": from_email,
        "to_email": target_email,
        "id": result.get("id"),
        "error": result.get("error"),
    }


@router.get("/fix-it/inbox-recent", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def get_recent_inbox_emails() -> Dict[str, Any]:
    """Admin: list recent received emails from Resend inbound receiving API."""
    return await email_monitor_service.list_recent_received_emails(limit=10)


@router.get("/fix-it/schema", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def get_baserow_schema() -> Dict[str, Any]:
    """Admin: return Baserow table field names and IDs (no row data or PII)."""
    try:
        from ...services.baserow_service import baserow_service as airtable_service
        return {"success": True, "tables": airtable_service.get_tables_schema()}
    except Exception:
        logger.error("Error fetching Baserow schema", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to fetch schema")


@router.delete("/fix-it/garages/{row_id}", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def delete_garage(row_id: int) -> Dict[str, Any]:
    """Admin: delete a garage row from the Baserow 'Fix it' table by row ID."""
    from ...services.baserow_service import baserow_service as airtable_service
    deleted = airtable_service.delete_record('Fix it', row_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to delete garage row")
    _invalidate_garages_cache()
    return {"success": True, "deleted_id": row_id}


_GARAGES_CACHE: Dict[str, Any] = {"ts": 0.0, "items": None}
_GARAGES_CACHE_TTL_SECONDS = 300


def _invalidate_garages_cache() -> None:
    _GARAGES_CACHE["ts"] = 0.0
    _GARAGES_CACHE["items"] = None


def _slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value or "")
    ascii_text = normalized.encode("ascii", "ignore").decode("ascii").lower()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_text).strip("-")
    return slug or "garage"


def _infer_country_and_town(address: str) -> Tuple[str, str]:
    addr = (address or "").strip()
    addr_l = addr.lower()
    if "luxembourg" in addr_l or re.search(r"\bL-\d{4}\b", addr, re.IGNORECASE):
        country = "LU"
    elif "belgium" in addr_l or "belgique" in addr_l or "belgien" in addr_l:
        country = "BE"
    elif "france" in addr_l or "frankreich" in addr_l:
        country = "FR"
    elif "germany" in addr_l or "deutschland" in addr_l or "allemagne" in addr_l:
        country = "DE"
    elif re.search(r"\b(?:54|66)\d{3}\b", addr):
        country = "DE"
    elif re.search(r"\b57\d{3}\b", addr):
        country = "FR"
    elif re.search(r"\b6[6-9]\d{2}\b", addr):
        country = "BE"
    else:
        country = "LU"

    town = ""
    match = re.search(r"(?:L-)?\b\d{4,5}\b\s+([^,]+)", addr, re.IGNORECASE)
    if match:
        town = match.group(1).strip()
    elif addr:
        parts = [p.strip() for p in addr.split(",") if p.strip()]
        if len(parts) >= 2:
            town = parts[-1]
    return country, town


def _get_cached_public_garages() -> List[Dict[str, Any]]:
    now = time.time()
    cached_items = _GARAGES_CACHE.get("items")
    if cached_items is not None and (now - float(_GARAGES_CACHE.get("ts", 0.0))) < _GARAGES_CACHE_TTL_SECONDS:
        return cached_items

    from ...services.baserow_service import baserow_service as airtable_service
    raw_garages = airtable_service.get_fix_it_garages()

    items: List[Dict[str, Any]] = []
    seen_slugs = set()
    for g in raw_garages:
        name = (g.get("name") or "").strip()
        if not name:
            continue
        base_slug = _slugify(name)
        slug = base_slug
        if slug in seen_slugs:
            slug = f"{base_slug}-{g.get('id')}"
        seen_slugs.add(slug)

        address = (g.get("address") or "").strip()
        country, town = _infer_country_and_town(address)
        specialties_raw = (g.get("specialties") or "").strip()
        specialties_list = [s.strip() for s in specialties_raw.split(",") if s.strip()]

        items.append({
            "id": g.get("id"),
            "slug": slug,
            "name": name,
            "address": address,
            "town": town,
            "country": country,
            "phone": (g.get("phone") or "").strip(),
            "website": (g.get("website") or "").strip(),
            "specialties": specialties_raw,
            "specialties_list": specialties_list,
            "reviews": (g.get("reviews") or "").strip(),
            "verified": True,
        })

    _GARAGES_CACHE["ts"] = now
    _GARAGES_CACHE["items"] = items
    return items


@router.get("/garages", response_model=Dict[str, Any])
async def list_public_garages() -> Dict[str, Any]:
    """Public directory endpoint returning verified partner body shops without raw email addresses."""
    try:
        items = _get_cached_public_garages()
        return {"success": True, "total": len(items), "garages": items}
    except Exception:
        logger.error("Error loading public garages directory", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to load body shops directory",
        )


@router.get("/garages/{identifier}", response_model=Dict[str, Any])
async def get_public_garage(identifier: str) -> Dict[str, Any]:
    """Public detail endpoint returning a single verified partner body shop by slug or Baserow ID."""
    try:
        items = _get_cached_public_garages()
        needle = (identifier or "").strip().lower()
        for item in items:
            if item["slug"] == needle or str(item.get("id")) == needle:
                return {"success": True, "garage": item}
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Garage not found")
    except HTTPException:
        raise
    except Exception:
        logger.error("Error loading public garage profile", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to load garage profile",
        )


@router.delete("/fix-it/received-emails/{row_id}", response_model=Dict[str, Any], dependencies=[Depends(require_admin_api_key)])
async def delete_received_email(row_id: int) -> Dict[str, Any]:
    """Admin: delete a test row from the Baserow 'Received Email' table by row ID."""
    from ...services.baserow_service import baserow_service as airtable_service
    deleted = airtable_service.delete_record('Received Email', row_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to delete received email row")
    return {"success": True, "deleted_id": row_id}
