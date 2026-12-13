import base64
import hashlib
import hmac
import json
import logging
import logging.handlers
import os
import sys
import time
from datetime import datetime
from fastapi import FastAPI, HTTPException, Request, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Dict, List, Optional, Any
from sqlalchemy.orm import Session

# Ensure logs directory exists
os.makedirs('logs', exist_ok=True)

# Create logs directory if it doesn't exist
log_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'logs'))
os.makedirs(log_dir, exist_ok=True)

# Environment-aware config
is_prod = os.getenv("ENVIRONMENT", "development").lower() == "production"
enable_docs = (not is_prod) or (os.getenv("ENABLE_DOCS", "false").lower() == "true")
log_level = logging.INFO if is_prod else logging.DEBUG

# Configure root logger
root_logger = logging.getLogger()
root_logger.setLevel(log_level)

# Clear existing handlers
for handler in root_logger.handlers[:]:
    root_logger.removeHandler(handler)

# Create console handler
console_handler = logging.StreamHandler()
console_handler.setLevel(log_level)

# Create file handler for general logs
log_file = os.path.join(log_dir, 'garagefy.log')
file_handler = logging.handlers.RotatingFileHandler(
    log_file,
    maxBytes=10*1024*1024,  # 10MB
    backupCount=5,
    encoding='utf-8'
)
file_handler.setLevel(log_level)

# Create file handler for request logs
request_log_file = os.path.join(log_dir, 'requests.log')
request_handler = logging.handlers.RotatingFileHandler(
    request_log_file,
    maxBytes=10*1024*1024,  # 10MB
    backupCount=5,
    encoding='utf-8'
)
request_handler.setLevel(logging.INFO)

# Create formatters
log_format = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
detailed_format = '%(asctime)s - %(name)s - %(levelname)s - [%(filename)s:%(lineno)d] - %(message)s'

console_formatter = logging.Formatter(log_format)
file_formatter = logging.Formatter(detailed_format)
request_formatter = logging.Formatter('%(asctime)s - %(message)s')

# Set formatters
console_handler.setFormatter(console_formatter)
file_handler.setFormatter(file_formatter)
request_handler.setFormatter(request_formatter)

# Add handlers to root logger
root_logger.addHandler(console_handler)
root_logger.addHandler(file_handler)

# Create a separate logger for requests
request_logger = logging.getLogger('request_logger')
request_logger.setLevel(logging.INFO)
request_logger.addHandler(request_handler)
request_logger.propagate = False

# Create module logger
logger = logging.getLogger(__name__)
logger.info("Starting Garagefy API server")
from sqlalchemy.exc import SQLAlchemyError
from . import models, schemas
from .core.database import get_db, engine
from .core.auth import require_admin_api_key
from .api.endpoints import service_requests, quotes  # Import routers
from pydantic import BaseModel
from dotenv import load_dotenv

# Logger already configured above

# Import Base from core.database where it's now defined
from .core.database import Base, engine

# Create database tables
Base.metadata.create_all(bind=engine)

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Garagefy API",
    description="API for connecting car owners with specialized body shops in Luxembourg",
    version="1.0.0",
    docs_url="/docs" if enable_docs else None,
    redoc_url="/redoc" if enable_docs else None,
    openapi_url="/openapi.json" if enable_docs else None,
)

# Import scheduler service
from app.services.scheduler_service import scheduler_service

# Startup event - start the scheduler
@app.on_event("startup")
async def startup_event():
    """Start background tasks on application startup"""
    try:
        logger.info("Application startup - initializing scheduler")
        scheduler_service.start()
        logger.info("Scheduler started successfully")
    except Exception as e:
        logger.error(f"Error starting scheduler: {str(e)}", exc_info=True)

# Shutdown event - stop the scheduler
@app.on_event("shutdown")
async def shutdown_event():
    """Clean up background tasks on application shutdown"""
    try:
        logger.info("Application shutdown - stopping scheduler")
        scheduler_service.stop()
        logger.info("Scheduler stopped successfully")
    except Exception as e:
        logger.error(f"Error stopping scheduler: {str(e)}", exc_info=True)

# Configure CORS
origins = [
    # Production domains
    "https://garagefy.app",
    "https://www.garagefy.app",
]
if not is_prod:
    origins.extend([
        # Local development
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
        "http://localhost:5000",
        "http://127.0.0.1:5000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:8005",
        "http://127.0.0.1:8005",
    ])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import the endpoint routers
from app.api.endpoints import garage_responses, fix_it

# Include the routers
app.include_router(
    service_requests.router,
    prefix="/api",
    tags=["service-requests"],
    responses={status.HTTP_404_NOT_FOUND: {"description": "Not found"}},
)

app.include_router(
    quotes.router,
    prefix="/api",
    tags=["quotes"],
    responses={status.HTTP_404_NOT_FOUND: {"description": "Not found"}},
)

app.include_router(
    garage_responses.router,
    prefix="/api",
    tags=["garage-responses"],
    responses={status.HTTP_404_NOT_FOUND: {"description": "Not found"}},
)

app.include_router(
    fix_it.router,
    prefix="/api",
    tags=["fix-it"],
    responses={status.HTTP_404_NOT_FOUND: {"description": "Not found"}},
)


@app.middleware("http")
async def db_session_middleware(request: Request, call_next):
    try:
        response = await call_next(request)
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        response = JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"}
        )
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

@app.get("/")
async def root() -> Dict[str, str]:
    return {"message": "Welcome to Garagefy API - Body Shop Quote Comparison Platform"}

@app.get("/health")
async def health_check() -> Dict[str, Any]:
    """Health check endpoint"""
    return {"status": "healthy"}

@app.post("/api/debug/check-emails", dependencies=[Depends(require_admin_api_key)])
async def debug_check_emails() -> Dict[str, Any]:
    """Manually trigger email check for debugging"""
    from app.services.email_monitor_service import email_monitor_service

    logger.info("🔍 Manual email check triggered via debug endpoint")

    try:
        result = await email_monitor_service.check_and_process_new_emails(mark_as_read=False)
        logger.info(f"📊 Email check result: {result}")
        return {
            "success": True,
            "message": "Email check completed",
            "result": result
        }
    except Exception as e:
        logger.error(f"❌ Error in debug email check: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

@app.post("/api/test/write-received-email", dependencies=[Depends(require_admin_api_key)])
async def test_write_received_email() -> Dict[str, Any]:
    """Test endpoint to write a record to the Received Email table"""
    from app.services.baserow_service import BaserowService
    from datetime import datetime, timezone

    logger.info("🧪 Test write to Received Email table triggered")

    try:
        baserow = BaserowService()

        # Prepare test email data
        test_vin = "1HGBH41JXMN109186"  # Valid VIN format
        test_email_data = {
            'from_email': 'test-garage@example.com',
            'subject': f'Test Quote - EUR 450 - {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}',
            'body': 'This is a test email to verify the Received Email table is working.\n\nQuote: EUR 450\n\nTest Garage',
            'received_at': datetime.now(timezone.utc).isoformat()
        }

        logger.info(f"Writing test record with VIN: {test_vin}")

        # Write to Received Email table
        result = baserow.store_received_email(test_email_data, vin=test_vin)

        if result.get('success'):
            record_id = result.get('data', {}).get('id')
            logger.info(f"✅ SUCCESS: Created record {record_id} in Received Email table")

            return {
                "success": True,
                "message": "Test record created successfully in Received Email table",
                "record_id": record_id,
                "vin": test_vin,
                "from_email": test_email_data['from_email'],
                "timestamp": test_email_data['received_at']
            }
        else:
            error = result.get('error', 'Unknown error')
            logger.error(f"❌ FAILED to write to Received Email table: {error}")
            return {
                "success": False,
                "error": error
            }

    except Exception as e:
        logger.error(f"❌ Exception in test_write_received_email: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@app.post("/api/webhooks/resend")
async def resend_inbound_webhook(request: Request) -> Dict[str, Any]:
    """Public webhook endpoint for Resend email.received events."""
    raw_body = await request.body()
    webhook_secret = os.getenv("RESEND_WEBHOOK_SECRET", "").strip()
    if not webhook_secret:
        raise HTTPException(status_code=503, detail="Webhook secret is not configured")

    svix_id = request.headers.get("svix-id", "")
    svix_ts = request.headers.get("svix-timestamp", "")
    svix_sig = request.headers.get("svix-signature", "")
    if not svix_id or not svix_ts or not svix_sig:
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    try:
        ts_int = int(svix_ts)
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    if abs(int(time.time()) - ts_int) > 300:
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    try:
        secret_b64 = webhook_secret[6:] if webhook_secret.startswith("whsec_") else webhook_secret
        secret_key = base64.b64decode(secret_b64)
        signed_content = f"{svix_id}.{svix_ts}.{raw_body.decode('utf-8')}".encode("utf-8")
        expected_sig = base64.b64encode(
            hmac.new(secret_key, signed_content, hashlib.sha256).digest()
        ).decode("utf-8")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    sig_valid = False
    for token in svix_sig.split():
        if token.startswith("v1,") and hmac.compare_digest(token[3:], expected_sig):
            sig_valid = True
            break
    if not sig_valid:
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    try:
        payload = json.loads(raw_body.decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    event_type = payload.get("type")
    if event_type != "email.received":
        return {"received": True, "ignored": True, "type": event_type}

    data = payload.get("data") or {}
    email_id = data.get("email_id") or data.get("id")
    if not email_id:
        return {"received": True, "ignored": True, "reason": "missing_email_id"}

    try:
        from .services.email_monitor_service import email_monitor_service
        from .services.customer_response_service import customer_response_service

        res = await email_monitor_service.process_resend_email_by_id(email_id, mark_as_read=True)
        if res.get("processed"):
            await customer_response_service.check_and_send_customer_responses()
        return {"received": True, "result": res}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing Resend webhook for email_id={email_id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")
