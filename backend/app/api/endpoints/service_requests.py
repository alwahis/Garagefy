from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from typing import Dict, Any, List, Optional
import hmac
import logging
import os
import re
import time
from datetime import datetime
from ...services.baserow_service import baserow_service as airtable_service
from ...services.fix_it_service import fix_it_service

router = APIRouter()
logger = logging.getLogger(__name__)

_ip_rate_limits: Dict[str, List[float]] = {}
_RATE_LIMIT_MAX_REQUESTS = 5
_RATE_LIMIT_WINDOW_SECONDS = 900

_EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_VIN_REGEX = re.compile(r"^[A-HJ-NPR-Z0-9]{17}$")
_PHONE_REGEX = re.compile(r"^[+\d\s().-]{6,30}$")
_ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
_MAX_IMAGE_SIZE = 10 * 1024 * 1024

async def _process_service_request(
    name: str,
    email: str,
    phone: str,
    car_brand: str,
    vin: str,
    license_plate: str,
    notes: str,
    images: List[Dict[str, Any]],
    is_admin_test: bool = False,
    request_id: str = ""
) -> Dict[str, Any]:
    """Process service request and return result"""
    try:
        logger.info(f"Starting to process service request_id={request_id} vin_last4={vin[-4:]} image_count={len(images)}")
        
        # Upload images to Cloudinary
        image_urls = []
        for img in images:
            try:
                if not isinstance(img, dict) or 'content' not in img:
                    logger.warning(f"Skipping invalid image data: {img}")
                    continue
                
                # Log image info (without content)
                logger.info(f"Uploading image to Cloudinary: {img.get('filename', 'unnamed')}, "
                           f"size: {len(img['content']) if img.get('content') else 0} bytes")
                
                # Upload to Cloudinary
                url = airtable_service._upload_file_to_cloudinary(
                    img['content'],
                    img.get('filename', f"image_{int(time.time())}.jpg")
                )
                
                if url:
                    image_urls.append({'url': url})
                    logger.info(f"Successfully uploaded image to Cloudinary: {url}")
                else:
                    logger.error(f"Failed to upload image to Cloudinary")
                
            except Exception as e:
                logger.error(f"Error uploading image to Cloudinary: {str(e)}", exc_info=True)
                continue
        
        logger.info(f"Uploaded {len(image_urls)} images to Cloudinary")
        
        # Process the form data and create the service request
        try:
            if is_admin_test:
                record_id = f"test_{request_id}"
                logger.info(f"Admin test mode: skipping customer creation for request_id={request_id} vin_last4={vin[-4:]}")
            else:
                # Use the correct method to create a customer record in Baserow
                result = airtable_service.create_customer({
                    'Name': name,
                    'Email': email,
                    'phone': phone,
                    'car_brand': car_brand,
                    'VIN': vin,
                    'Plate Number': license_plate,
                    'Note': notes,
                    'Image': image_urls if image_urls else None
                })

                if not result or 'success' not in result:
                    logger.error("Invalid response from Baserow service")
                    raise HTTPException(
                        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                        detail="Internal server error while processing request"
                    )

                if not result['success']:
                    error_msg = result.get('error', 'Unknown error')
                    logger.error(f"Failed to create service request: {error_msg}")
                    raise HTTPException(
                        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                        detail="Internal server error while processing request"
                    )

                record_id = result.get('record_id')
                logger.info(f"Successfully processed service request_id={request_id} vin_last4={vin[-4:]}")

            # Return result with image URLs
            return {
                'success': True,
                'record_id': record_id,
                'image_urls': [img['url'] for img in image_urls],
                'error': None
            }
            
        except HTTPException:
            raise
        except Exception as e:
            logger.exception(f"Error creating service request: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Internal server error while processing request"
            )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Unexpected error processing service request: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while processing request"
        )

def _send_notifications(
    request_id: str,
    car_brand: str,
    vin: str,
    license_plate: str,
    notes: str,
    image_urls: List[str],
    test_recipient: Optional[str] = None
):
    """Send quote request notifications to all garages in Fix it table.
    
    This function sends emails to garages WITHOUT customer PII (name, email, phone).
    Only includes request ID, car brand, VIN, damage notes, and image links.
    
    NOTE: This is a synchronous wrapper for the async email sending function
    to work properly with FastAPI BackgroundTasks.
    """
    import asyncio
    
    logger.info(f"⚡ BACKGROUND TASK STARTED - Preparing to send quote requests for request ID: {request_id}")
    logger.info(f"🔍 DEBUG: fix_it_service type: {type(fix_it_service)}")
    logger.info(f"🔍 DEBUG: fix_it_service has send_quote_requests: {hasattr(fix_it_service, 'send_quote_requests')}")
    
    try:
        logger.info(f"📧 Sending quote requests to garages for request_id={request_id} vin_last4={vin[-4:]} image_count={len(image_urls)}")
        
        # Create a new event loop for this background task
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        try:
            logger.info(f"🔍 DEBUG: About to call fix_it_service.send_quote_requests()")
            result = loop.run_until_complete(
                fix_it_service.send_quote_requests(
                    request_id=request_id,
                    car_brand=car_brand,
                    vin=vin,
                    license_plate=license_plate,
                    damage_notes=notes,
                    image_urls=image_urls,
                    test_recipient=test_recipient
                )
            )
            logger.info(f"🔍 DEBUG: Result from send_quote_requests: {result}")
            
            if result.get('success'):
                logger.info(f"✅ BACKGROUND TASK SUCCESS - Sent quote requests to {result.get('garages_contacted', 0)} garages")
            else:
                logger.error(f"❌ BACKGROUND TASK FAILED - Failed to send quote requests: {result.get('error', 'Unknown error')}")
        finally:
            loop.close()
        
    except Exception as e:
        error_msg = f"❌ BACKGROUND TASK ERROR - Error sending quote requests to garages: {str(e)}"
        logger.error(error_msg, exc_info=True)
        # Don't re-raise as this is a background task

# Dictionary to store in-flight requests with timestamps (in production, use Redis or similar)
_in_flight_requests = {}

# Store processed request IDs with timestamps to prevent duplicates
_processed_request_ids = {}

# Timeout for in-flight requests (in seconds)
_IN_FLIGHT_TIMEOUT = 300  # 5 minutes

# Cleanup interval (in seconds)
_CLEANUP_INTERVAL = 3600  # 1 hour
_last_cleanup = 0

def _cleanup_old_requests():
    global _last_cleanup
    current_time = time.time()
    if current_time - _last_cleanup > _CLEANUP_INTERVAL:
        _last_cleanup = current_time
        logger.info("Cleaning up old requests")
        for request_key, (timestamp, _) in list(_in_flight_requests.items()):
            if current_time - timestamp > _IN_FLIGHT_TIMEOUT:
                logger.info(f"Removing expired request: {request_key}")
                _in_flight_requests.pop(request_key, None)
        for request_id, timestamp in list(_processed_request_ids.items()):
            if current_time - timestamp > _IN_FLIGHT_TIMEOUT:
                logger.info(f"Removing expired request ID: {request_id}")
                _processed_request_ids.pop(request_id, None)

def _generate_request_key(name: str, email: str, phone: str, vin: str, notes: str) -> str:
    """Generate a unique key for deduplication"""
    import hashlib
    request_str = f"{name}:{email}:{phone}:{vin}:{notes}"
    return hashlib.md5(request_str.encode()).hexdigest()

@router.post("/service-requests", response_model=Dict[str, Any])
async def create_service_request(
    background_tasks: BackgroundTasks,
    request: Request,
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    carBrand: str = Form(...),
    vin: str = Form(...),
    licensePlate: str = Form(""),
    notes: str = Form(""),
    requestId: str = Form(""),
    website: str = Form(""),
    testRecipient: str = Form(""),
    images: List[UploadFile] = File([])
) -> Dict[str, Any]:
    effective_request_id = requestId.strip() or f"req_{int(time.time())}"
    logger.info(f"Received service request - request_id={effective_request_id}")

    try:
        # 1. Honeypot check
        if website.strip():
            logger.info(f"Honeypot triggered for request_id={effective_request_id}")
            return {"success": True, "message": "Request received"}

        current_time = time.time()

        # 2. Admin-only testRecipient check
        is_admin_test = False
        test_recipient_clean = testRecipient.strip()
        if test_recipient_clean:
            expected_admin_key = os.getenv("ADMIN_API_KEY", "").strip()
            x_admin_key = (request.headers.get("X-Admin-Key") or "").strip()
            if not expected_admin_key or not x_admin_key or not hmac.compare_digest(x_admin_key, expected_admin_key):
                raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
            if len(test_recipient_clean) > 254 or not _EMAIL_REGEX.match(test_recipient_clean):
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid testRecipient email address")
            is_admin_test = True

        # 3. Per-IP rate limiting (5 requests per 900s), skipped for valid admin testRecipient calls
        if not is_admin_test:
            xff = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
            client_ip = xff if xff else (request.client.host if request.client else "unknown")
            cutoff = current_time - _RATE_LIMIT_WINDOW_SECONDS
            for ip in list(_ip_rate_limits.keys()):
                fresh = [ts for ts in _ip_rate_limits[ip] if ts > cutoff]
                if fresh:
                    _ip_rate_limits[ip] = fresh
                else:
                    _ip_rate_limits.pop(ip, None)
            timestamps = _ip_rate_limits.get(client_ip, [])
            if len(timestamps) >= _RATE_LIMIT_MAX_REQUESTS:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please wait a few minutes before trying again."
                )
            timestamps.append(current_time)
            _ip_rate_limits[client_ip] = timestamps

        # 4. Server-side field normalization & validation
        vin_clean = vin.strip().upper()
        email_clean = email.strip()
        name_clean = name.strip()
        brand_clean = carBrand.strip()
        plate_clean = licensePlate.strip()
        phone_clean = phone.strip()
        notes_clean = notes.strip()

        if not (1 <= len(name_clean) <= 120):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Name must be between 1 and 120 characters")
        if len(email_clean) > 254 or not _EMAIL_REGEX.match(email_clean):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please provide a valid email address")
        if not (1 <= len(brand_clean) <= 80):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Car brand must be between 1 and 80 characters")
        if not _VIN_REGEX.match(vin_clean):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="VIN must be a valid 17-character Vehicle Identification Number")
        if not (1 <= len(plate_clean) <= 30):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="License plate must be between 1 and 30 characters")
        if phone_clean and not _PHONE_REGEX.match(phone_clean):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please provide a valid phone number")
        if len(notes_clean) > 2000:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Notes must be 2000 characters or fewer")

        # 5. Server-side image upload validation
        non_empty_images = [img for img in images if getattr(img, "filename", None)]
        if is_admin_test:
            if len(non_empty_images) > 5:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A maximum of 5 images is allowed")
        else:
            if not (1 <= len(non_empty_images) <= 5):
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please upload between 1 and 5 images")

        logger.info(f"Validated request_id={effective_request_id} vin_last4={vin_clean[-4:]} image_count={len(non_empty_images)}")

        # Run cleanup of old requests if needed
        _cleanup_old_requests()

        # Check for duplicate request ID or similar recent request (skip in admin test mode)
        request_key = _generate_request_key(name_clean, email_clean, phone_clean, vin_clean, notes_clean)
        if not is_admin_test:
            if request_key in _in_flight_requests:
                timestamp, _ = _in_flight_requests[request_key]
                if current_time - timestamp < _IN_FLIGHT_TIMEOUT:
                    logger.warning(f"Duplicate request detected (key: {request_key[:8]}...), last processed {current_time - timestamp:.2f}s ago")
                    return JSONResponse(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        content={"detail": "A similar request was recently processed. Please wait before trying again."}
                    )
                else:
                    _in_flight_requests.pop(request_key, None)

            if requestId and requestId in _processed_request_ids:
                timestamp = _processed_request_ids[requestId]
                if current_time - timestamp < _IN_FLIGHT_TIMEOUT:
                    logger.warning(f"Duplicate request ID detected: {requestId}")
                    return JSONResponse(
                        status_code=status.HTTP_409_CONFLICT,
                        content={"detail": "This request has already been processed"}
                    )
                else:
                    _processed_request_ids.pop(requestId, None)

            _in_flight_requests[request_key] = (current_time, effective_request_id)
            _processed_request_ids[requestId or effective_request_id] = current_time

        # Validate & read images
        image_data = []
        for image in non_empty_images:
            await image.seek(0)
            contents = await image.read(_MAX_IMAGE_SIZE + 1)
            if len(contents) > _MAX_IMAGE_SIZE:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Each image must be 10MB or smaller"
                )
            content_type = (image.content_type or "").lower()
            is_valid_jpeg = content_type in {"image/jpeg", "image/jpg"} and contents.startswith(b"\xff\xd8\xff")
            is_valid_png = content_type == "image/png" and contents.startswith(b"\x89PNG\r\n\x1a\n")
            is_valid_webp = content_type == "image/webp" and len(contents) >= 12 and contents[:4] == b"RIFF" and contents[8:12] == b"WEBP"
            if not (is_valid_jpeg or is_valid_png or is_valid_webp):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Only valid JPEG, PNG, and WebP images are allowed"
                )
            image_data.append({
                "filename": image.filename or f"image_{int(time.time())}.jpg",
                "content": contents,
                "content_type": content_type
            })

        try:
            result = await _process_service_request(
                name=name_clean,
                email=email_clean,
                phone=phone_clean,
                car_brand=brand_clean,
                vin=vin_clean,
                license_plate=plate_clean,
                notes=notes_clean,
                images=image_data,
                is_admin_test=is_admin_test,
                request_id=effective_request_id
            )

            image_urls = result.get('image_urls', [])

            logger.info(f"📧 Scheduling background task for request_id={effective_request_id} vin_last4={vin_clean[-4:]} image_count={len(image_urls)}")
            background_tasks.add_task(
                _send_notifications,
                request_id=effective_request_id,
                car_brand=brand_clean,
                vin=vin_clean,
                license_plate=plate_clean,
                notes=notes_clean,
                image_urls=image_urls,
                test_recipient=test_recipient_clean if is_admin_test else None
            )
            logger.info(f"✅ Background task scheduled for request_id={effective_request_id}")

            return result

        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error in service request processing for request_id={effective_request_id}: {str(e)}", exc_info=True)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Internal server error while processing request"
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Error in create_service_request for request_id={effective_request_id}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while processing request"
        )
