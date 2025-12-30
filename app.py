from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import re
import io
import base64
from datetime import datetime
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Store verified documents (in production, use a database)
verified_documents = []
used_serial_numbers = set()

# Document patterns
DOCUMENT_PATTERNS = {
    'PAN': {
        'regex': r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$',
        'keywords': ['income tax', 'permanent account number', 'pan'],
        'required_fields': ['name', 'father', 'date of birth']
    },
    'AADHAR': {
        'regex': r'^[2-9]{1}[0-9]{3}\s?[0-9]{4}\s?[0-9]{4}$',
        'keywords': ['uidai', 'aadhaar', 'unique identification'],
        'required_fields': ['address', 'date of birth', 'gender']
    },
    'GST': {
        'regex': r'^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$',
        'keywords': ['goods and services tax', 'gstin', 'tax invoice'],
        'required_fields': ['legal name', 'trade name', 'state']
    },
    'CIN': {
        'regex': r'^[LU]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$',
        'keywords': ['certificate of incorporation', 'company', 'registrar'],
        'required_fields': ['company name', 'registered office', 'cin']
    }
}

def extract_text_from_pdf(pdf_file):
    """Extract text content from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text.lower()
    except Exception as e:
        return None

def detect_document_type(text):
    """Detect document type based on keywords"""
    max_score = 0
    detected_type = None
    
    for doc_type, config in DOCUMENT_PATTERNS.items():
        score = sum(1 for keyword in config['keywords'] if keyword in text)
        if score > max_score:
            max_score = score
            detected_type = doc_type
    
    return detected_type if max_score > 0 else None

def extract_document_number(text, doc_type):
    """Extract document number based on type"""
    if doc_type not in DOCUMENT_PATTERNS:
        return None
    
    pattern = DOCUMENT_PATTERNS[doc_type]['regex']
    # Remove spaces for matching
    text_cleaned = re.sub(r'\s+', '', text.upper())
    
    matches = re.findall(pattern, text_cleaned)
    return matches[0] if matches else None

def verify_required_fields(text, doc_type):
    """Check if document contains required fields"""
    if doc_type not in DOCUMENT_PATTERNS:
        return False, []
    
    required = DOCUMENT_PATTERNS[doc_type]['required_fields']
    found_fields = []
    missing_fields = []
    
    for field in required:
        if field.lower() in text:
            found_fields.append(field)
        else:
            missing_fields.append(field)
    
    return len(missing_fields) == 0, missing_fields

def validate_pan(pan_number):
    """Validate PAN card specific rules"""
    if not pan_number or len(pan_number) != 10:
        return False, "Invalid length"
    
    # 4th character indicates entity type
    entity_char = pan_number[3]
    valid_entities = ['P', 'C', 'F', 'A', 'T', 'B', 'L', 'J', 'G']
    
    if entity_char not in valid_entities:
        return False, f"Invalid entity type: {entity_char}"
    
    return True, "Valid PAN format"

def validate_gst(gst_number):
    """Validate GST specific rules"""
    if not gst_number or len(gst_number) != 15:
        return False, "Invalid length"
    
    # First 2 digits should be valid state code (01-37)
    state_code = int(gst_number[:2])
    if state_code < 1 or state_code > 37:
        return False, f"Invalid state code: {state_code}"
    
    # Characters 3-12 should be valid PAN
    pan_in_gst = gst_number[2:12]
    pan_valid, _ = validate_pan(pan_in_gst)
    
    if not pan_valid:
        return False, "Embedded PAN is invalid"
    
    return True, f"Valid GST (State: {state_code})"

def validate_aadhar(aadhar_number):
    """Validate Aadhar with Verhoeff algorithm"""
    # Remove spaces
    aadhar = re.sub(r'\s+', '', aadhar_number)
    
    if len(aadhar) != 12:
        return False, "Invalid length"
    
    if not aadhar[0] in '23456789':
        return False, "First digit must be 2-9"
    
    # Verhoeff checksum
    d_table = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
        [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
        [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
        [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
        [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
        [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
        [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
        [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
        [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
    ]
    
    p_table = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
        [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
        [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
        [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
        [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
        [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
        [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
    ]
    
    c = 0
    digits = [int(d) for d in reversed(aadhar)]
    
    for i, digit in enumerate(digits):
        c = d_table[c][p_table[i % 8][digit]]
    
    if c == 0:
        return True, "Valid Aadhar checksum"
    else:
        return False, "Invalid Aadhar checksum"

def validate_cin(cin_number):
    """Validate CIN specific rules"""
    if not cin_number or len(cin_number) != 21:
        return False, "Invalid length"
    
    # Extract year (positions 8-11)
    year = int(cin_number[7:11])
    current_year = datetime.now().year
    
    if year < 1900 or year > current_year:
        return False, f"Invalid incorporation year: {year}"
    
    return True, f"Valid CIN (Incorporation: {year})"

@app.route('/api/verify-document', methods=['POST'])
def verify_document():
    """Main endpoint for document verification"""
    try:
        # Get file and metadata
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        user_type = request.form.get('userType', 'investor')
        serial_number = request.form.get('serialNumber', '')
        
        if not serial_number:
            return jsonify({'error': 'Serial number is required'}), 400
        
        # Check serial number uniqueness
        if serial_number in used_serial_numbers:
            return jsonify({
                'status': 'rejected',
                'error': 'Serial number already exists',
                'checks': {
                    'serialUnique': False
                }
            }), 400
        
        # Extract text from PDF
        pdf_file = io.BytesIO(file.read())
        text = extract_text_from_pdf(pdf_file)
        
        if not text:
            return jsonify({
                'status': 'rejected',
                'error': 'Could not extract text from PDF'
            }), 400
        
        # Detect document type
        doc_type = detect_document_type(text)
        
        if not doc_type:
            return jsonify({
                'status': 'rejected',
                'error': 'Could not identify document type',
                'checks': {
                    'documentTypeDetected': False
                }
            }), 400
        
        # Extract document number
        doc_number = extract_document_number(text, doc_type)
        
        # Verify required fields
        fields_valid, missing_fields = verify_required_fields(text, doc_type)
        
        # Initialize checks
        checks = {
            'documentTypeDetected': True,
            'documentNumberExtracted': doc_number is not None,
            'requiredFieldsPresent': fields_valid,
            'serialUnique': True
        }
        
        # Document-specific validation
        validation_result = None
        validation_message = ""
        
        if doc_number:
            if doc_type == 'PAN':
                validation_result, validation_message = validate_pan(doc_number)
                checks['panFormatValid'] = validation_result
                
            elif doc_type == 'GST':
                validation_result, validation_message = validate_gst(doc_number)
                checks['gstFormatValid'] = validation_result
                
            elif doc_type == 'AADHAR':
                validation_result, validation_message = validate_aadhar(doc_number)
                checks['aadharChecksumValid'] = validation_result
                
            elif doc_type == 'CIN':
                validation_result, validation_message = validate_cin(doc_number)
                checks['cinFormatValid'] = validation_result
        
        # Determine overall status
        all_checks_passed = all(checks.values())
        status = 'approved' if all_checks_passed else 'rejected'
        
        # Create verification result
        result = {
            'id': len(verified_documents) + 1,
            'status': status,
            'documentType': doc_type,
            'documentNumber': doc_number,
            'serialNumber': serial_number,
            'userType': user_type,
            'timestamp': datetime.now().isoformat(),
            'checks': checks,
            'validationMessage': validation_message,
            'missingFields': missing_fields if not fields_valid else [],
            'fileName': secure_filename(file.filename)
        }
        
        # Store result
        if status == 'approved':
            used_serial_numbers.add(serial_number)
            verified_documents.append(result)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'error': str(e)
        }), 500

@app.route('/api/verifications', methods=['GET'])
def get_verifications():
    """Get all verification history"""
    return jsonify(verified_documents), 200

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get verification statistics"""
    total = len(verified_documents)
    approved = sum(1 for v in verified_documents if v['status'] == 'approved')
    rejected = total - approved
    
    return jsonify({
        'total': total,
        'approved': approved,
        'rejected': rejected
    }), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)