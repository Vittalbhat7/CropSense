import io
import numpy as np
from PIL import Image, UnidentifiedImageError

IMAGE_SIZE = (224, 224)

def decode_and_resize_image(image_bytes: bytes) -> np.ndarray:
    """Decode an uploaded image as RGB and resize it to the training size.

    IMPORTANT: Do not call DenseNet preprocess_input here. The saved model
    applies preprocess_input internally through its Lambda layer.
    """
    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            image = image.convert("RGB")
            image = image.resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
            array = np.asarray(image, dtype=np.float32)
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValueError("The uploaded file is not a readable image.") from exc

    return np.expand_dims(array, axis=0)
