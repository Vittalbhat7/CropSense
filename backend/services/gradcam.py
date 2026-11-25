
import base64
import io

import numpy as np
import tensorflow as tf
import cv2
from PIL import Image

from services.preprocessing import decode_and_resize_image


def _to_data_url(rgb_array: np.ndarray) -> str:
    image = Image.fromarray(
        np.uint8(np.clip(rgb_array, 0, 255))
    )

    buffer = io.BytesIO()
    image.save(buffer, format="PNG")

    encoded = base64.b64encode(
        buffer.getvalue()
    ).decode("ascii")

    return f"data:image/png;base64,{encoded}"


def generate_gradcam(model, image_bytes: bytes, class_index: int) -> dict:
    """
    Grad-CAM for the saved DenseNet169 model.

    Uses the final spatial feature maps from the nested
    DenseNet169 backbone (7 x 7 x 1664).
    """

    backbone_index = next(
        (
            i for i, layer in enumerate(model.layers)
            if isinstance(layer, tf.keras.Model)
        ),
        None
    )

    if backbone_index is None:
        raise ValueError("Could not locate DenseNet169 backbone.")

    backbone = model.layers[backbone_index]

    image_batch = decode_and_resize_image(image_bytes)
    image_tensor = tf.convert_to_tensor(image_batch)

    with tf.GradientTape() as tape:

        # Apply the original model's preprocessing Lambda.
        x = image_tensor

        for layer in model.layers[1:backbone_index]:
            x = layer(x, training=False)

        # Extract final DenseNet169 spatial feature maps.
        backbone_output = backbone(x, training=False)

        tape.watch(backbone_output)

        # Pass feature maps through the remaining classifier layers.
        x = backbone_output

        for layer in model.layers[backbone_index + 1:]:
            x = layer(x, training=False)

        if class_index < 0 or class_index >= int(model.output_shape[-1]):
            raise ValueError(f"Invalid class index: {class_index}")

        class_score = x[:, int(class_index)]

    gradients = tape.gradient(class_score, backbone_output)

    if gradients is None:
        raise RuntimeError(
            "Could not calculate gradients for DenseNet169 feature maps."
        )

    # Calculate channel importance weights.
    weights = tf.reduce_mean(
        gradients,
        axis=(1, 2),
        keepdims=True
    )

    # Generate Grad-CAM heatmap.
    heatmap = tf.reduce_sum(
        weights * backbone_output,
        axis=-1
    )[0]

    heatmap = tf.maximum(heatmap, 0)

    maximum = tf.reduce_max(heatmap)

    heatmap = heatmap / (
        maximum + tf.keras.backend.epsilon()
    )

    heatmap = heatmap.numpy()

    # Resize heatmap to original model input dimensions.
    original = (
        Image.open(io.BytesIO(image_bytes))
        .convert("RGB")
        .resize((224, 224))
    )

    original_array = np.asarray(original)

    heatmap_resized = cv2.resize(
        heatmap,
        (224, 224)
    )

    colored = cv2.applyColorMap(
        np.uint8(255 * heatmap_resized),
        cv2.COLORMAP_JET
    )

    colored = cv2.cvtColor(
        colored,
        cv2.COLOR_BGR2RGB
    )

    overlay = np.uint8(
        0.55 * original_array + 0.45 * colored
    )

    return {
        "target_layer": backbone.name,
        "heatmap_png": _to_data_url(colored),
        "overlay_png": _to_data_url(overlay),
    }
