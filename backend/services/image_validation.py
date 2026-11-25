import io
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
MIN_WIDTH = 100
MIN_HEIGHT = 100

def validate_image(image_bytes: bytes, filename: str) -> dict:
    issues = []
    warnings = []

    if not image_bytes:
        return {"valid": False, "issues": ["The uploaded file is empty."], "warnings": []}

    if len(image_bytes) > MAX_FILE_SIZE_BYTES:
        issues.append("Image exceeds the 10 MB upload limit.")

    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        issues.append("Only JPG, JPEG and PNG files are supported.")

    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            image.verify()
        with Image.open(io.BytesIO(image_bytes)) as image:
            width, height = image.size
            image_format = image.format
            if width < MIN_WIDTH or height < MIN_HEIGHT:
                issues.append(f"Image dimensions are too small ({width}x{height}). Minimum is {MIN_WIDTH}x{MIN_HEIGHT}.")
            if image_format not in {"JPEG", "PNG"}:
                issues.append("Image content must be JPEG or PNG.")
    except (UnidentifiedImageError, OSError, ValueError):
        return {"valid": False, "issues": ["File content is not a valid supported image."], "warnings": []}

    image_array = cv2.imdecode(np.frombuffer(image_bytes, np.uint8), cv2.IMREAD_COLOR)
    if image_array is not None:
        gray = cv2.cvtColor(image_array, cv2.COLOR_BGR2GRAY)
        brightness = float(np.mean(gray))
        blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())

        if brightness < 45:
            warnings.append("The image appears quite dark. Consider taking it in natural daylight.")
        elif brightness > 220:
            warnings.append("The image may be overexposed. Avoid very bright direct light.")
        if blur_score < 35:
            warnings.append("The image may be blurry. Try focusing directly on the leaf.")
    else:
        brightness, blur_score = None, None

    return {
        "valid": len(issues) == 0,
        "filename": filename,
        "format": image_format,
        "width": width,
        "height": height,
        "size_bytes": len(image_bytes),
        "brightness_mean": brightness,
        "blur_score": blur_score,
        "issues": issues,
        "warnings": warnings,
    }
