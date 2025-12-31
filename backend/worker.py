import sys
import json
import fitz
import pytesseract
import re

def verify_gst_logic(upload_path):
    try:
        doc = fitz.open(upload_path)
        # Extract text from the first page
        text = doc[0].get_text("text")
        
        # 1. Define the "DNA" of a GST REG-06 Document
        landmarks = {
            "header": "Government of India",
            "form_type": "Form GST REG-06",
            "title": "Registration Certificate",
            "table_headers": ["Registration Number", "Legal Name", "Trade Name"]
        }

        # 2. Check presence of landmarks
        found_landmarks = []
        for key, value in landmarks.items():
            if isinstance(value, list):
                # Check if all table headers exist
                if all(header.lower() in text.lower() for header in value):
                    found_landmarks.append(key)
            else:
                if value.lower() in text.lower():
                    found_landmarks.append(key)

        # 3. Calculate Match Percentage
        match_score = (len(found_landmarks) / len(landmarks)) * 100
        
        # A genuine GST paper must have at least the Form Type and Header
        is_verified = "header" in found_landmarks and "form_type" in found_landmarks

        print(json.dumps({
            "verified": is_verified,
            "score": match_score,
            "message": "GST Format Validated" if is_verified else "Invalid GST Format",
            "detected": found_landmarks
        }))

    except Exception as e:
        print(json.dumps({"verified": False, "error": str(e)}))

if __name__ == "__main__":
    # We don't even need a1.pdf anymore because we know the GST "DNA"
    if len(sys.argv) > 2:
        verify_gst_logic(sys.argv[2])