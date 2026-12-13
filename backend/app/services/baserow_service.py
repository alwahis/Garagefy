import os
import re
import requests
import logging
from typing import Dict, List, Optional, Any
from datetime import datetime, timezone
from dotenv import load_dotenv
import json

load_dotenv()

class BaserowService:
    """Service for interacting with Baserow database"""

    TABLE_FIELD_MAPS = {
        'Fix it': {
            'Name': 'field_6389820',
            'Address': 'field_6389821',
            'Phone': 'field_6389822',
            'Email': 'field_6389823',
            'Website': 'field_6389824',
            'Reviews': 'field_6389825',
            'Specialties': 'field_6389826',
        },
        'Customer details': {
            'Name': 'field_6389828',
            'Phone': 'field_6389829',
            'Email': 'field_6389830',
            'VIN': 'field_6389831',
            'Notes': 'field_6389832',
            'Brand': 'field_6389833',
            'Date and Time': 'field_6389834',
            'Image': 'field_6389835',
            'Sent Emails': 'field_6389836',
            'Plate Number': 'field_6389837',
        },
        'Received Email': {
            'VIN': 'field_6389838',
            'Email': 'field_6389839',
            'Subject': 'field_6389840',
            'Body': 'field_6389841',
            'Received At': 'field_6389842',
            'Quote': 'field_6389843',
        },
        'Recevied email': {
            'VIN': 'field_6389838',
            'Email': 'field_6389839',
            'Subject': 'field_6389840',
            'Body': 'field_6389841',
            'Received At': 'field_6389842',
            'Quote': 'field_6389843',
        },
        'Received': {
            'VIN': 'field_6389838',
            'Email': 'field_6389839',
            'Subject': 'field_6389840',
            'Body': 'field_6389841',
            'Received At': 'field_6389842',
            'Quote': 'field_6389843',
        },
    }

    def __init__(self):
        self.base_url = os.getenv('BASEROW_URL', 'https://api.baserow.io')
        self.api_token = os.getenv('BASEROW_API_TOKEN')
        self.database_id = os.getenv('BASEROW_DATABASE_ID')

        if not self.api_token:
            raise ValueError("Missing BASEROW_API_TOKEN in .env")
        if not self.database_id:
            raise ValueError("Missing BASEROW_DATABASE_ID in .env")

        self.headers = {
            'Authorization': f'Token {self.api_token}',
            'Content-Type': 'application/json'
        }

        # Table ID mappings
        self.table_ids = {
            'Customer details': int(os.getenv('BASEROW_TABLE_CUSTOMER_DETAILS', 0)),
            'Fix it': int(os.getenv('BASEROW_TABLE_FIX_IT', 0)),
            'Received Email': int(os.getenv('BASEROW_TABLE_RECEIVED_EMAIL', 0)),
            # Quotes subsystem
            'Quotes': int(os.getenv('BASEROW_TABLE_QUOTES', 0)),
            'Service Requests': int(os.getenv('BASEROW_TABLE_SERVICE_REQUESTS', 0)),
        }

        self.logger = logging.getLogger(__name__)
        self.logger.info(f"Initializing Baserow service for database {self.database_id}")

        # Hardcoded field IDs for Received Email table
        # These are fixed field IDs that match the Baserow table structure
        # If field names don't match exactly, dynamic lookup fails, so we hardcode them
        # NOTE: Update these if you recreate the Received Email table
        self.received_email_fields = {
            'VIN': 6389838,      # VIN field
            'Email': 6389839,    # Garage email
            'Subject': 6389840,  # Email subject
            'Body': 6389841,     # Email body
            'Received At': 6389842,  # Timestamp
            'Quote': 6389843,    # Extracted quote/price
        }

        # Cache for field IDs (will be populated on first use)
        self._field_id_cache = {}
        self._table_field_maps_cache: Dict[str, Dict[str, str]] = {}

    def _get_field_id_by_name(self, table_id: int, field_name: str) -> Optional[int]:
        """
        Get the field ID for a given field name in a table
        This is used to dynamically map field names to IDs instead of hardcoding them
        """
        cache_key = f"{table_id}:{field_name}"

        # Check cache first
        if cache_key in self._field_id_cache:
            return self._field_id_cache[cache_key]

        try:
            # Check if we've already fetched all fields for this table
            table_cache_key = f"_table_{table_id}_fetched"
            if table_cache_key not in self._field_id_cache:
                # Fetch ALL fields for this table at once (efficiency improvement)
                endpoint = f'/api/database/fields/table/{table_id}/'
                response = self._make_request('GET', endpoint)

                if isinstance(response, list):
                    field_names = []
                    for field in response:
                        field_id = field.get('id')
                        name = field.get('name')
                        if field_id and name:
                            self._field_id_cache[f"{table_id}:{name}"] = field_id
                            field_names.append(name)

                    # Mark this table as fetched
                    self._field_id_cache[table_cache_key] = True
                    self.logger.info(f"📋 Table {table_id} has {len(response)} fields: {field_names}")

            # Now check the cache for the requested field
            if cache_key in self._field_id_cache:
                return self._field_id_cache[cache_key]

            self.logger.warning(f"Could not find field '{field_name}' in table {table_id}")
            return None

        except Exception as e:
            self.logger.error(f"Error getting field ID for '{field_name}': {str(e)}")
            return None

    def _make_request(self, method: str, endpoint: str, data: Dict = None, params: Dict = None) -> Dict:
        """Make HTTP request to Baserow API"""
        url = f'{self.base_url}{endpoint}'

        try:
            # Log requests at debug level to avoid log spam in production
            self.logger.debug(f"BASEROW REQUEST: {method} {endpoint}")

            # CRITICAL: Log and validate ALL POST requests
            if method == 'POST':
                self.logger.warning(f"🚨 POST REQUEST to: {endpoint}")
                self.logger.warning(f"🚨 POST DATA keys: {list(data.keys()) if data else 'NONE'}")

                # Check if this is a table endpoint
                if '/api/database/rows/table/' in endpoint:
                    table_id_match = endpoint.split('/table/')[-1].split('/')[0]
                    received_email_table_id = str(os.getenv('BASEROW_TABLE_RECEIVED_EMAIL', ''))

                    self.logger.warning(f"🚨 Table ID in request: {table_id_match}")
                    self.logger.warning(f"🚨 Received Email Table ID from env: {received_email_table_id}")

                    # Check if this is the Received Email table - apply strict validation
                    if table_id_match == received_email_table_id and received_email_table_id:
                        self.logger.warning(f"🚨🚨🚨 CREATING RECORD IN RECEIVED EMAIL TABLE 🚨🚨🚨")

                        # Reject empty payloads
                        if not data or len(data) == 0:
                            error_msg = f"BLOCKED: Empty payload for Received Email table"
                            self.logger.error(error_msg)
                            raise ValueError(error_msg)

                        # Log payload keys only (no PII values)
                        self.logger.warning(f"Received Email table POST payload keys: {list(data.keys())}")

                        # Check if ANY field contains a valid VIN (17 alphanumeric chars)
                        vin_pattern = r'^[A-HJ-NPR-Z0-9]{17}$'
                        has_valid_vin = False
                        vin_value = None

                        for key, value in data.items():
                            if value and isinstance(value, str):
                                value_stripped = value.strip().upper()
                                if len(value_stripped) == 17 and re.match(vin_pattern, value_stripped):
                                    has_valid_vin = True
                                    vin_value = value_stripped
                                    self.logger.warning(f"✅ Found VIN in field {key}: {vin_value}")
                                    break

                        if not has_valid_vin:
                            self.logger.error(f"❌ BLOCKED: No valid VIN found in payload")
                            self.logger.error(f"❌ Payload fields checked: {list(data.keys())}")
                            raise ValueError(f"BLOCKED: No valid VIN found in payload")

                        self.logger.warning(f"✅ Valid VIN found: {vin_value}, proceeding with save")

            if method == 'GET':
                response = requests.get(url, headers=self.headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, headers=self.headers, json=data, params=params, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, headers=self.headers, json=data, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=self.headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")

            if response.status_code >= 400:
                error_msg = response.text
                try:
                    error_json = response.json()
                    error_msg = error_json.get('error', error_msg)
                    # Log detailed error for debugging
                    self.logger.error(f"API Error ({response.status_code}): {error_msg}")
                    self.logger.error(f"Full error response: {json.dumps(error_json, indent=2)}")
                    if 'detail' in error_json:
                        self.logger.error(f"Error details: {error_json['detail']}")
                    # Log field-specific errors for validation issues
                    if isinstance(error_json, dict):
                        for key, value in error_json.items():
                            if key not in ['error', 'detail']:
                                self.logger.error(f"Field error [{key}]: {value}")
                except Exception:
                    self.logger.error(f"Raw error response: {response.text}")
                raise Exception(f"Baserow API error: {error_msg}")

            return response.json() if response.text else {}

        except requests.exceptions.Timeout:
            self.logger.error(f"Request timeout: {url}")
            raise
        except Exception as e:
            self.logger.error(f"Request failed: {str(e)}")
            raise

    def get_fix_it_garages(self) -> List[Dict[str, Any]]:
        """
        Fetch all garages from 'Fix it' table

        Returns:
            List of garage dictionaries with name, email, address, etc.
        """
        try:
            table_id = self.table_ids['Fix it']
            self.logger.info(f"🔍 Fetching garages from Fix it table (ID: {table_id})")

            garages = []
            page = 1

            while True:
                endpoint = f'/api/database/rows/table/{table_id}/'
                params = {'page': page, 'size': 100}

                response = self._make_request('GET', endpoint, params=params)

                for record in response.get('results', []):
                    # Baserow returns fields by ID, try both field names and field IDs
                    # Field mapping for Fix it table:
                    # field_6389820 = Name
                    # field_6389821 = Address
                    # field_6389822 = Phone
                    # field_6389823 = Email
                    # field_6389824 = Website
                    # field_6389825 = Reviews
                    # field_6389826 = Specialties

                    name = record.get('Name') or record.get('field_6389820', '')
                    email = record.get('Email') or record.get('field_6389823', '')
                    address = record.get('Address') or record.get('field_6389821', '')
                    phone_value = record.get('Phone') or record.get('field_6389822', '')
                    website = record.get('Website') or record.get('field_6389824', '')
                    reviews = record.get('Reviews') or record.get('field_6389825', '')
                    specialties = record.get('Specialties') or record.get('field_6389826', '')

                    garage = {
                        'id': record.get('id'),
                        'name': name,
                        'email': email,
                        'address': address,
                        # Expose both 'phone' and 'phone_number' for compatibility
                        'phone': phone_value,
                        'phone_number': phone_value,
                        'website': website,
                        'specialties': specialties,
                        'reviews': reviews
                    }

                    # Only add garages with valid email
                    if garage['email'] and '@' in garage['email']:
                        garages.append(garage)
                        self.logger.info(f"✅ Loaded garage: {garage['name']} ({garage['email']})")
                    else:
                        self.logger.warning(f"⚠️ Skipping garage '{garage['name']}' - invalid email")

                # Check if there are more pages
                if not response.get('next'):
                    break
                page += 1

            self.logger.info(f"📧 Total valid garages: {len(garages)}")
            return garages

        except Exception as e:
            self.logger.error(f"❌ Error fetching garages: {str(e)}", exc_info=True)
            return []

    def create_customer(self, data: dict) -> Dict[str, Any]:
        """
        Create a new customer record in 'Customer details' table

        Args:
            data: Dictionary with keys like Name, Email, VIN, Phone, etc.

        Returns:
            Dict with success status and record_id
        """
        try:
            table_id = self.table_ids['Customer details']
            self.logger.info(f"🔍 DEBUG: Customer details table ID: {table_id}")
            self.logger.info(f"🔍 DEBUG: All table IDs: {self.table_ids}")

            # Validate table ID
            if not table_id or table_id == 0:
                error_msg = f"Invalid Customer details table ID: {table_id}. Check BASEROW_TABLE_CUSTOMER_DETAILS env var"
                self.logger.error(error_msg)
                return {'success': False, 'error': error_msg, 'record_id': None}

            # Validate required fields
            if not data.get('Name') or not data.get('Email'):
                error_msg = "Name and Email are required"
                self.logger.error(error_msg)
                return {'success': False, 'error': error_msg, 'record_id': None}

            # Prepare payload with field IDs for Customer details table
            # Customer details table field mappings:
            # field_6389828 = Name
            # field_6389829 = Phone
            # field_6389830 = Email
            # field_6389831 = VIN
            # field_6389832 = Notes
            # field_6389833 = Brand
            # field_6389834 = Date and Time
            # field_6389835 = Image
            # field_6389836 = Sent Emails
            # field_6389837 = Plate Number

            payload = {}

            # Name (required) - field_6389828
            name_value = (data.get('Name') or '').strip()
            if name_value:
                payload['field_6389828'] = name_value

            # Email (required) - field_6389830
            email_value = (data.get('Email') or '').strip()
            if email_value:
                payload['field_6389830'] = email_value

            # VIN - field_6389831
            vin_value = data.get('VIN')
            if vin_value:
                payload['field_6389831'] = str(vin_value).strip()

            # Phone - field_6389829
            phone_value = data.get('Phone') or data.get('phone') or data.get('phone_number')
            if phone_value:
                payload['field_6389829'] = str(phone_value).strip()

            # Brand - field_6389833
            brand_value = data.get('Brand') or data.get('car_brand') or data.get('carBrand')
            if brand_value:
                payload['field_6389833'] = str(brand_value).strip()
            # Plate Number - field_6389837
            plate_value = data.get('Plate Number') or data.get('License Plate') or data.get('license_plate')
            if plate_value:
                payload['field_6389837'] = str(plate_value).strip()

            # Notes - field_6389832
            notes_value = data.get('Notes') or data.get('Note') or data.get('notes')
            if notes_value:
                payload['field_6389832'] = str(notes_value).strip()

            # Date and Time - field_6389834
            # Baserow expects date-time in ISO format without timezone info for date fields
            # or with timezone for datetime fields
            try:
                # Try ISO format with timezone first (for datetime fields)
                payload['field_6389834'] = datetime.now(timezone.utc).isoformat()
            except Exception as e:
                self.logger.warning(f"Could not set date field with timezone: {e}, trying without timezone")
                # Fallback to just the date part if datetime field doesn't work
                payload['field_6389834'] = datetime.now().isoformat()

            # Handle images - field_6389835 (Image file field) and field_6389836 (Sent Emails text field)
            # NOTE: Baserow file/image fields require file uploads, not URLs
            # Solution: Store Cloudinary URLs in the Sent Emails text field (field_6389836)
            if data.get('Image'):
                images = data['Image']
                if not isinstance(images, list):
                    images = [images]

                # Extract URLs from image data
                image_urls = []
                for img in images:
                    if isinstance(img, dict) and 'url' in img:
                        image_urls.append(img['url'])
                    elif isinstance(img, str):
                        image_urls.append(img)

                # Store image URLs in the Sent Emails text field (field_6389836)
                # This allows us to preserve the image URLs while avoiding file field validation errors
                if image_urls:
                    # Store as newline-separated URLs for better readability
                    image_urls_str = '\n'.join(image_urls)
                    payload['field_6389836'] = image_urls_str
                    self.logger.info(f"🔍 DEBUG: Stored {len(image_urls)} image URLs in field_6389836")
                    self.logger.info(f"🔍 DEBUG: Image URLs: {image_urls_str}")

            self.logger.info(f"Creating customer record in table 'Customer details' ({table_id}) with keys: {list(payload.keys())}")

            # Validate payload has required fields
            required_fields = ['field_6389828', 'field_6389830']  # Name and Email
            missing_fields = [f for f in required_fields if f not in payload]
            if missing_fields:
                error_msg = f"Missing required fields in payload: {missing_fields}"
                self.logger.error(error_msg)
                return {'success': False, 'error': error_msg, 'record_id': None}

            # Validate field values
            for field_id, value in payload.items():
                if field_id in ['field_6389828', 'field_6389830']:  # Name and Email
                    if not value or (isinstance(value, str) and not value.strip()):
                        error_msg = f"Empty value for required field {field_id}"
                        self.logger.error(error_msg)
                        return {'success': False, 'error': error_msg, 'record_id': None}

                # Check for field type issues
                if field_id == 'field_6389835' and isinstance(value, list):  # Image field
                    # Ensure all items are valid dicts with 'url' key
                    for item in value:
                        if isinstance(item, dict):
                            if 'url' not in item or not item['url']:
                                self.logger.warning(f"Invalid image object - missing or empty 'url': {item}")
                        else:
                            self.logger.warning(f"Image field expects dict with 'url' key, got: {type(item)}")

            self.logger.info(f"🔍 DEBUG: Payload validation passed for {len(payload)} fields")

            endpoint = f'/api/database/rows/table/{table_id}/'
            self.logger.info(f"🔍 DEBUG: Endpoint: {endpoint}")
            self.logger.info(f"🔍 DEBUG: API Token present: {bool(self.api_token)}")
            response = self._make_request('POST', endpoint, data=payload)
            self.logger.info(f"🔍 DEBUG: Response keys: {list(response.keys()) if response else 'None'}")

            record_id = response.get('id')
            self.logger.info(f"✅ Created customer record: {record_id}")

            return {
                'success': True,
                'record_id': record_id,
                'error': None
            }

        except Exception as e:
            error_msg = f"Error creating customer: {str(e)}"
            self.logger.error(error_msg, exc_info=True)
            return {
                'success': False,
                'record_id': None,
                'error': error_msg
            }

    def _get_table_field_map(self, table_name: str) -> Dict[str, str]:
        """Return {field_name: 'field_<id>'} preferring live Baserow schema over hardcoded defaults."""
        if table_name in self._table_field_maps_cache:
            return self._table_field_maps_cache[table_name]
        merged = dict(self.TABLE_FIELD_MAPS.get(table_name, {}))
        table_id = self.table_ids.get(table_name)
        if table_id:
            try:
                response = self._make_request('GET', f'/api/database/fields/table/{table_id}/')
                if isinstance(response, list):
                    for field in response:
                        fid = field.get('id')
                        fname = field.get('name')
                        if fid and fname:
                            merged[fname] = f'field_{fid}'
                    self._table_field_maps_cache[table_name] = merged
                    return merged
            except Exception as e:
                self.logger.warning(f"Could not fetch live schema for {table_name}: {str(e)}")
        return merged

    def _resolve_received_email_field_ids(self) -> Dict[str, str]:
        """Resolve canonical Received Email keys ('VIN', 'Email', 'Subject', 'Body', 'Received At', 'Quote') to 'field_<id>'."""
        live_map = self._get_table_field_map('Received Email')
        resolved = {k: f"field_{v}" for k, v in self.received_email_fields.items()}
        patterns = {
            'VIN': ('vin',),
            'Email': ('email', 'from', 'sender', 'garage'),
            'Subject': ('subject', 'objet'),
            'Body': ('body', 'message', 'content', 'text'),
            'Received At': ('received', 'date', 'time', 'created'),
            'Quote': ('quote', 'price', 'amount', 'devis'),
        }
        for canonical, keywords in patterns.items():
            # Exact match first (case-insensitive)
            matched = next((fid for fname, fid in live_map.items() if fname.strip().lower() == canonical.lower()), None)
            if not matched:
                matched = next((fid for fname, fid in live_map.items() if any(kw in fname.lower() for kw in keywords)), None)
            if matched:
                resolved[canonical] = matched
        return resolved

    def get_tables_schema(self) -> Dict[str, Any]:
        """Return Baserow table field names, IDs, and types for core tables."""
        schema: Dict[str, Any] = {}
        for table_name in ('Fix it', 'Customer details', 'Received Email'):
            table_id = self.table_ids.get(table_name)
            if not table_id:
                schema[table_name] = []
                continue
            resp = self._make_request('GET', f'/api/database/fields/table/{table_id}/')
            if isinstance(resp, list):
                schema[table_name] = [
                    {
                        "name": f.get("name"),
                        "id": f"field_{f.get('id')}",
                        "type": f.get("type"),
                    }
                    for f in resp
                ]
            else:
                schema[table_name] = []
        return schema

    def _normalize_row_fields(self, table_name: str, raw: Dict[str, Any]) -> Dict[str, Any]:
        """Return a shallow copy of raw keeping field_XXXXX keys and adding human-readable aliases."""
        normalized = dict(raw)
        field_map = dict(self._get_table_field_map(table_name))
        if table_name in ('Received Email', 'Recevied email', 'Received'):
            field_map.update(self._resolve_received_email_field_ids())
        for human_name, field_id in field_map.items():
            if field_id in raw and human_name not in normalized:
                normalized[human_name] = raw[field_id]
        return normalized

    def _translate_write_fields(self, table_name: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Translate human-readable field names to Baserow field_XXXXX IDs; explicit field_XXXXX wins."""
        field_map = self._get_table_field_map(table_name)
        translated: Dict[str, Any] = {}
        for key, val in data.items():
            target_key = field_map.get(key, key)
            if target_key == key or target_key not in data:
                translated[target_key] = val
        return translated

    def get_records(self, table_name: str, formula: str = "", filter_dict: Dict = None) -> List[Dict[str, Any]]:
        """Get records from a table with optional filtering.

        This helper emulates the Airtable SDK shape by returning each row as a
        dict with an ``id`` and a nested ``fields`` mapping so existing code
        that does ``record.get('fields', {})`` continues to work unchanged.

        Supported filtering:
        - No formula: returns all rows (optionally filtered by ``filter_dict``)
        - Simple equality: ``{VIN} = "ABC123"`` or ``{VIN} = 'ABC123'``
        - AND of equalities: ``AND({Email}="x", {Subject}="y")``

        Args:
            table_name: Logical table name (e.g. ``'Customer details'``).
            formula: Simple Airtable-style formula used in existing code.
            filter_dict: Optional simple equality filter of the form::

                {'field': 'VIN', 'value': 'ABC123'}

        Returns:
            List of Airtable-style records: ``{'id': ..., 'fields': {...}}``.
        """
        try:
            table_id = self.table_ids.get(table_name)
            if not table_id:
                raise ValueError(f"Unknown table: {table_name}")

            def _strip_quotes(value: str) -> str:
                value = value.strip()
                if (value.startswith('"') and value.endswith('"')) or (
                    value.startswith("'") and value.endswith("'")
                ):
                    return value[1:-1]
                return value

            def _match_simple(expr: str, row: Dict[str, Any]) -> bool:
                """Match a simple equality expression against a row.

                Supports patterns like ``{VIN} = "ABC123"``.
                If parsing fails, returns True (non-filtering) to avoid
                accidentally dropping data.
                """
                expr = expr.strip()
                m = re.match(r"^\{\s*([^}]+)\s*\}\s*=\s*(.+)$", expr)
                if not m:
                    return True
                field_name = m.group(1).strip()
                raw_val = _strip_quotes(m.group(2).strip())
                actual = row.get(field_name)
                return str(actual).strip() == raw_val

            def _formula_matches(row: Dict[str, Any]) -> bool:
                if not formula:
                    return True
                expr = formula.strip()
                # Handle AND(condition1, condition2, ...)
                if expr.upper().startswith("AND(") and expr.endswith(")"):
                    inner = expr[4:-1]
                    parts = [p for p in inner.split(',') if p.strip()]
                    for part in parts:
                        if not _match_simple(part, row):
                            return False
                    return True
                # Fallback: single simple condition
                return _match_simple(expr, row)

            records: List[Dict[str, Any]] = []
            page = 1

            while True:
                endpoint = f'/api/database/rows/table/{table_id}/'
                params = {'page': page, 'size': 100}

                response = self._make_request('GET', endpoint, params=params)

                for raw in response.get('results', []):
                    normalized = self._normalize_row_fields(table_name, raw)

                    # Apply formula-based filtering first
                    if not _formula_matches(normalized):
                        continue

                    # Optional simple client-side filter on a single field
                    if filter_dict:
                        field = filter_dict.get('field')
                        value = filter_dict.get('value')
                        if field and normalized.get(field) != value:
                            continue

                    wrapped = {
                        'id': raw.get('id'),
                        'fields': normalized,
                    }
                    records.append(wrapped)

                if not response.get('next'):
                    break
                page += 1

            return records

        except Exception as e:
            self.logger.error(f"Error getting records from {table_name}: {str(e)}")
            return []

    def update_record(self, table_name: str, record_id: int, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Update a record in a table

        Args:
            table_name: Name of the table
            record_id: ID of the record to update
            data: Dictionary of fields to update

        Returns:
            Updated record or None if failed
        """
        try:
            table_id = self.table_ids.get(table_name)
            if not table_id:
                raise ValueError(f"Unknown table: {table_name}")

            endpoint = f'/api/database/rows/table/{table_id}/{record_id}/'
            data = self._translate_write_fields(table_name, data)
            response = self._make_request('PATCH', endpoint, data=data)

            self.logger.info(f"✅ Updated record {record_id} in {table_name}")

            # Preserve Airtable-style shape for callers expecting 'fields'
            if response:
                return {
                    'id': response.get('id'),
                    'fields': response,
                }
            return None

        except Exception as e:
            self.logger.error(f"Error updating record: {str(e)}")
            return None

    def delete_record(self, table_name: str, record_id: int) -> bool:
        """
        Delete a record from a table

        Args:
            table_name: Name of the table
            record_id: ID of the record to delete

        Returns:
            True if successful, False otherwise
        """
        try:
            table_id = self.table_ids.get(table_name)
            if not table_id:
                raise ValueError(f"Unknown table: {table_name}")

            endpoint = f'/api/database/rows/table/{table_id}/{record_id}/'
            self._make_request('DELETE', endpoint)

            self.logger.info(f"✅ Deleted record {record_id} from {table_name}")
            return True

        except Exception as e:
            self.logger.error(f"Error deleting record: {str(e)}")
            return False

    def _extract_quote_from_text(self, text: str) -> str:
        """
        Extract price/quote from email text.
        Looks for common price patterns like:
        - €500, 500€, EUR 500, 500 EUR
        - $500, 500$, USD 500
        - Price: 500, Total: 500, Quote: 500

        Args:
            text: Email body or subject text

        Returns:
            Extracted price string or empty string if not found
        """
        if not text:
            return ''

        # Common price patterns
        patterns = [
            # Euro patterns: €500, 500€, EUR 500, 500 EUR, 500,00€
            r'€\s*(\d+(?:[.,]\d{2})?)',
            r'(\d+(?:[.,]\d{2})?)\s*€',
            r'EUR\s*(\d+(?:[.,]\d{2})?)',
            r'(\d+(?:[.,]\d{2})?)\s*EUR',
            # Dollar patterns
            r'\$\s*(\d+(?:[.,]\d{2})?)',
            r'(\d+(?:[.,]\d{2})?)\s*\$',
            r'USD\s*(\d+(?:[.,]\d{2})?)',
            # With labels
            r'(?:price|total|quote|cost|amount)[\s:]+€?\s*(\d+(?:[.,]\d{2})?)',
            r'(?:price|total|quote|cost|amount)[\s:]+\$?\s*(\d+(?:[.,]\d{2})?)',
        ]

        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                price = match.group(1) if match.lastindex else match.group(0)
                self.logger.info(f"💰 Extracted quote: {price}")
                return price.strip()

        return ''

    def store_received_email(self, email_data: Dict[str, Any], vin: str = None) -> Dict[str, Any]:
        """
        Store a received email in the 'Received Email' table

        Args:
            email_data: Dictionary with from_email, subject, body, received_at, attachments
            vin: Vehicle Identification Number

        Returns:
            Dict with success status and record data
        """
        try:
            # IMPORTANT: Validate VIN before saving
            # Do not save emails without VIN to avoid creating empty records
            if not vin or not str(vin).strip():
                error_msg = f"Cannot store email without VIN. Email from: {email_data.get('from_email', 'unknown')}"
                self.logger.error(error_msg)
                return {'success': False, 'error': error_msg}

            # CRITICAL: Validate that email has content (body or subject)
            body = email_data.get('body', '').strip()
            subject = email_data.get('subject', '').strip()
            if not body and not subject:
                error_msg = f"Cannot store email without body or subject. Email from: {email_data.get('from_email', 'unknown')}"
                self.logger.error(error_msg)
                return {'success': False, 'error': error_msg}

            table_id = self.table_ids['Received Email']

            # Validate table ID
            if not table_id or table_id == 0:
                error_msg = f"Invalid Received Email table ID: {table_id}. Check BASEROW_TABLE_RECEIVED_EMAIL env var"
                self.logger.error(error_msg)
                raise ValueError(error_msg)

            self.logger.info(f"🔍 DEBUG: Using table ID {table_id} for Received Email table")

            # Check for duplicates by VIN AND Email (same garage shouldn't respond twice for same VIN)
            try:
                if vin and email_data.get('from_email'):
                    garage_email = email_data.get('from_email', '').strip().lower()
                    # Get all records for this VIN
                    existing_records = self.get_records(
                        'Received Email',
                        formula=f'{{VIN}} = "{vin}"'
                    )

                    # Check if this specific garage already responded for this VIN
                    for record in existing_records:
                        # Use dynamic field lookup - try 'Email' field name first
                        existing_email = record.get('fields', {}).get('Email', '').strip().lower()
                        if not existing_email:
                            # Fallback: check all fields for an email-like value
                            for key, value in record.get('fields', {}).items():
                                if value and isinstance(value, str) and '@' in value:
                                    existing_email = value.strip().lower()
                                    break
                        if existing_email == garage_email:
                            self.logger.info(f"Duplicate response detected: Garage {garage_email} already responded for VIN {vin}, skipping save")
                            return record
                else:
                    if not vin:
                        self.logger.warning(f"No VIN provided, cannot check for duplicates")
                    if not email_data.get('from_email'):
                        self.logger.warning(f"No email provided, cannot check for duplicates")
            except Exception as e:
                self.logger.warning(f"Could not check for duplicates: {str(e)}, will proceed with save")

            # Use HARDCODED field IDs for Received Email table
            # This is more reliable than dynamic lookup which can fail on field name mismatches
            field_ids = self._resolve_received_email_field_ids()
            field_vin = field_ids['VIN']
            field_email = field_ids['Email']
            field_subject = field_ids['Subject']
            field_body = field_ids['Body']
            field_received_at = field_ids['Received At']
            field_quote = field_ids['Quote']

            # Extract quote/price from email body and subject
            body_text = email_data.get('body', '')
            subject_text = email_data.get('subject', '')
            combined_text = f"{subject_text} {body_text}"
            extracted_quote = self._extract_quote_from_text(combined_text)

            # Build payload with hardcoded field IDs
            payload = {
                field_vin: vin,  # VIN - CRITICAL
                field_email: email_data.get('from_email', '').strip().lower(),
                field_subject: email_data.get('subject', 'No Subject'),
                field_body: email_data.get('body', ''),
                field_received_at: email_data.get('received_at', datetime.now(timezone.utc).isoformat()),
            }

            # Add quote if extracted
            if extracted_quote:
                payload[field_quote] = extracted_quote

            self.logger.info(f"📧 Storing email: VIN={vin}, from={email_data.get('from_email', '')}")
            self.logger.info(f"📧 Field IDs: VIN={field_vin}, Email={field_email}, Subject={field_subject}, Body={field_body}")

            endpoint = f'/api/database/rows/table/{table_id}/'
            response = self._make_request('POST', endpoint, data=payload)

            self.logger.info(f"✅ Stored email from {email_data.get('from_email', '')} for VIN {vin}")
            # Return with success flag for proper status checking
            return {
                'success': True,
                'data': response
            }

        except Exception as e:
            self.logger.error(f"Error storing email: {str(e)}", exc_info=True)
            return {'success': False, 'error': str(e)}

    def record_garage_response(self, response_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Record a garage response in the 'Received Email' table

        Args:
            response_data: Dictionary with garage_name, garage_email, request_id, vin, subject, body, etc.

        Returns:
            Dict with success status
        """
        try:
            # IMPORTANT: Validate VIN before saving
            # Do not save responses without VIN to avoid creating empty records
            vin = response_data.get('vin', '').strip() if response_data.get('vin') else ''
            if not vin:
                error_msg = f"Cannot record garage response without VIN. Garage: {response_data.get('garage_email', 'unknown')}"
                self.logger.error(error_msg)
                return {
                    'success': False,
                    'record': None,
                    'error': error_msg
                }

            # CRITICAL: Validate that response has content (body or subject)
            body = response_data.get('body', '').strip() if response_data.get('body') else ''
            subject = response_data.get('subject', '').strip() if response_data.get('subject') else ''
            if not body and not subject:
                error_msg = f"Cannot record garage response without body or subject. Garage: {response_data.get('garage_email', 'unknown')}"
                self.logger.error(error_msg)
                return {
                    'success': False,
                    'record': None,
                    'error': error_msg
                }

            table_id = self.table_ids['Received Email']

            # Validate table ID
            if not table_id or table_id == 0:
                error_msg = f"Invalid Received Email table ID: {table_id}. Check BASEROW_TABLE_RECEIVED_EMAIL env var"
                self.logger.error(error_msg)
                return {
                    'success': False,
                    'record': None,
                    'error': error_msg
                }

            self.logger.info(f"🔍 DEBUG: Using table ID {table_id} for Received Email table")

            # Use HARDCODED field IDs for Received Email table
            # This is more reliable than dynamic lookup which can fail on field name mismatches
            field_ids = self._resolve_received_email_field_ids()
            field_vin = field_ids['VIN']
            field_email = field_ids['Email']
            field_subject = field_ids['Subject']
            field_body = field_ids['Body']
            field_received_at = field_ids['Received At']
            field_quote = field_ids['Quote']

            # Extract quote/price from response body and subject
            body_text = response_data.get('body', '')
            subject_text = response_data.get('subject', '')
            combined_text = f"{subject_text} {body_text}"
            extracted_quote = self._extract_quote_from_text(combined_text)

            # Build payload with hardcoded field IDs
            payload = {
                field_vin: vin,  # VIN - CRITICAL for matching
                field_email: response_data.get('garage_email', ''),
                field_subject: response_data.get('subject', f"Response from {response_data.get('garage_name', '')}"),
                field_body: response_data.get('body', ''),
                field_received_at: response_data.get('response_date', datetime.now(timezone.utc).isoformat()),
            }

            # Add quote if extracted
            if extracted_quote:
                payload[field_quote] = extracted_quote

            self.logger.info(f"Storing garage response in table 'Received Email' ({table_id}) with keys: {list(payload.keys())}")

            endpoint = f'/api/database/rows/table/{table_id}/'
            response = self._make_request('POST', endpoint, data=payload)

            self.logger.info(f"✅ Recorded response from {response_data.get('garage_email')} for VIN {response_data.get('vin')}")

            return {
                'success': True,
                'record': response,
                'error': None
            }

        except Exception as e:
            error_msg = f"Error recording garage response: {str(e)}"
            self.logger.error(error_msg, exc_info=True)
            return {
                'success': False,
                'record': None,
                'error': error_msg
            }

    def get_record(self, table_name: str, record_id: int) -> Optional[Dict[str, Any]]:
        """Get a single record by ID.

        Returns an Airtable-style dict with ``id`` and ``fields`` keys so code
        written against the original Airtable service keeps working.
        """
        try:
            table_id = self.table_ids.get(table_name)
            if not table_id:
                raise ValueError(f"Unknown table: {table_name}")

            endpoint = f'/api/database/rows/table/{table_id}/{record_id}/'
            response = self._make_request('GET', endpoint)

            if not response:
                return None

            return {
                'id': response.get('id'),
                'fields': response,
            }

        except Exception as e:
            self.logger.error(f"Error getting record: {str(e)}")
            return None

    def create_record(self, table_name: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new record in a table.

        Returns an Airtable-style dict with ``id`` and ``fields`` keys so
        callers like ``quote_service`` can keep using ``record['fields']``.

        IMPORTANT: For 'Received Email' table, VIN is required to prevent empty records.
        """
        try:
            table_id = self.table_ids.get(table_name)
            if not table_id:
                raise ValueError(f"Unknown table: {table_name}")

            # CRITICAL: Prevent creating empty rows in Received Email table without VIN
            if table_name == 'Received Email':
                # Check if ANY field contains a valid VIN (17 alphanumeric chars)
                vin_pattern = r'^[A-HJ-NPR-Z0-9]{17}$'
                has_valid_vin = False

                for key, value in data.items():
                    if value and isinstance(value, str):
                        value_stripped = value.strip().upper()
                        if re.match(vin_pattern, value_stripped):
                            has_valid_vin = True
                            break

                if not has_valid_vin:
                    error_msg = f"Cannot create record in Received Email table without valid VIN. Data keys: {list(data.keys())}"
                    self.logger.error(error_msg)
                    raise ValueError(error_msg)

            endpoint = f'/api/database/rows/table/{table_id}/'
            response = self._make_request('POST', endpoint, data=data)

            return {
                'id': response.get('id') if response else None,
                'fields': response,
            }

        except Exception as e:
            self.logger.error(f"Error creating record: {str(e)}")
            raise

    def get_all_garages(self) -> List[Dict[str, Any]]:
        """Alias for get_fix_it_garages for compatibility"""
        return self.get_fix_it_garages()

    def _upload_file_to_cloudinary(self, file_content, filename):
        """
        Upload a file to Cloudinary and return the URL

        Args:
            file_content: File content as bytes or file-like object
            filename: Original filename

        Returns:
            str: URL of the uploaded file, or None if upload failed
        """
        try:
            import cloudinary
            import cloudinary.uploader
            import cloudinary.api
            import hashlib
            import time

            self.logger.info(f"Starting Cloudinary upload for file: {filename}")

            # Verify Cloudinary credentials
            cloud_name = os.getenv('CLOUDINARY_CLOUD_NAME')
            api_key = os.getenv('CLOUDINARY_API_KEY')
            api_secret = os.getenv('CLOUDINARY_API_SECRET')

            if not all([cloud_name, api_key, api_secret]):
                error_msg = "Missing Cloudinary configuration. Please check environment variables."
                self.logger.error(error_msg)
                return None

            self.logger.info("Cloudinary credentials verified")

            # Configure Cloudinary
            cloudinary.config(
                cloud_name=cloud_name,
                api_key=api_key,
                api_secret=api_secret,
                secure=True
            )

            # Ensure file_content is in the correct format
            if hasattr(file_content, 'read'):
                # If it's a file-like object, read its content
                file_content = file_content.read()

            if not file_content:
                self.logger.error("No file content provided")
                return None

            timestamp = str(int(time.time()))
            file_hash = hashlib.md5(file_content if isinstance(file_content, bytes) else file_content.encode()).hexdigest()

            # Clean the filename to remove any special characters
            clean_filename = re.sub(r'[^\w\d-]', '_', os.path.splitext(filename)[0])
            clean_extension = os.path.splitext(filename)[1].lower()
            public_id = f"garagefy/{clean_filename}_{timestamp}_{file_hash[:8]}{clean_extension}"

            self.logger.info(f"Preparing to upload file to Cloudinary. Size: {len(file_content)} bytes, Public ID: {public_id}")

            # Upload to Cloudinary with explicit resource type
            resource_type = "auto"
            if isinstance(filename, str):
                if filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp')):
                    resource_type = "image"
                elif filename.lower().endswith(('.mp4', '.webm', '.mov')):
                    resource_type = "video"
                elif filename.lower().endswith(('.pdf', '.doc', '.docx', '.txt')):
                    resource_type = "raw"

            try:
                result = cloudinary.uploader.upload(
                    file_content,
                    public_id=public_id,
                    folder="garagefy",
                    resource_type=resource_type,
                    overwrite=True,
                    unique_filename=True,
                    use_filename=True,
                    filename_override=os.path.basename(filename),
                    timeout=30  # 30 second timeout
                )

                self.logger.debug(f"Cloudinary upload response: {json.dumps(result, default=str)}")

                if not result:
                    self.logger.error("Cloudinary upload returned no result")
                    return None

                if 'secure_url' not in result:
                    self.logger.error(f"Cloudinary upload failed. Response: {result}")
                    return None

                self.logger.info(f"Successfully uploaded to Cloudinary: {result['secure_url']}")
                return result['secure_url']

            except cloudinary.api.Error as e:
                self.logger.error(f"Cloudinary API error: {str(e)}", exc_info=True)
                return None
            except Exception as e:
                self.logger.exception(f"Unexpected error during Cloudinary upload: {str(e)}")
                return None

        except Exception as e:
            self.logger.exception(f"Unexpected error in _upload_file_to_cloudinary: {str(e)}")
            return None


# Singleton instance - lazy initialization
_baserow_service_instance = None

def get_baserow_service():
    """Get or create the Baserow service instance (lazy initialization)"""
    global _baserow_service_instance
    if _baserow_service_instance is None:
        _baserow_service_instance = BaserowService()
    return _baserow_service_instance

# For backward compatibility, create a proxy object
class BaserowServiceProxy:
    """Proxy that lazily initializes the actual service"""
    def __getattr__(self, name):
        return getattr(get_baserow_service(), name)

baserow_service = BaserowServiceProxy()
