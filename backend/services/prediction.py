
from pathlib import Path
import numpy as np
import tensorflow as tf

from tensorflow.keras.applications.densenet import preprocess_input

from services.preprocessing import decode_and_resize_image
from services.disease_mapping import split_class_name


def load_prediction_model(model_path: str | Path):
    path = Path(model_path)

    if not path.is_file():
        raise FileNotFoundError(
            f"Model file not found: {path}. "
            "Place DenseNet169_Combined_38class.keras in backend/model/."
        )

    # The training notebook saved a Lambda(preprocess_input) layer.
    # Register the original DenseNet preprocessing function for deserialization.
    # safe_mode=False is needed for this trusted, locally-created model.
    model = tf.keras.models.load_model(
        path,
        compile=False,
        safe_mode=False,
        custom_objects={
            "preprocess_input": preprocess_input
        }
    )

    expected_shape = tuple(model.input_shape[1:])

    if expected_shape != (224, 224, 3):
        raise ValueError(
            f"Expected model input (224, 224, 3), got {expected_shape}."
        )

    return model


def predict_image(model, image_bytes: bytes, class_names: list[str]) -> dict:
    image_batch = decode_and_resize_image(image_bytes)

    probabilities = model.predict(image_batch, verbose=0)[0]

    if len(probabilities) != len(class_names):
        raise ValueError(
            f"Model returned {len(probabilities)} scores "
            f"but mapping has {len(class_names)} classes."
        )

    top_indices = np.argsort(probabilities)[::-1][:3]

    top_predictions = []

    for index in top_indices:
        details = split_class_name(class_names[int(index)])

        top_predictions.append({
            **details,
            "confidence": float(probabilities[index]) * 100.0,
            "index": int(index),
        })

    best = top_predictions[0]

    return {
        "predicted_index": best["index"],
        "class_name": best["class_name"],
        "plant": best["plant"],
        "disease": best["disease"],
        "confidence": best["confidence"],
        "top_predictions": top_predictions,
    }
