
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum

from services.disease_mapping import load_class_names
from services.image_validation import validate_image
from services.prediction import predict_image, load_prediction_model
from services.gradcam import generate_gradcam

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "DenseNet169_Combined_38class.keras"
CLASS_NAMES_PATH = BASE_DIR / "model" / "class_names_38.json"

model = None
class_names = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, class_names
    class_names = load_class_names(CLASS_NAMES_PATH)
    model = load_prediction_model(MODEL_PATH)
    if len(class_names) != int(model.output_shape[-1]):
        raise RuntimeError(
            f"Class mapping has {len(class_names)} entries but model outputs "
            f"{model.output_shape[-1]} classes."
        )
    yield
    # TensorFlow model resources are released when the process exits.

app = FastAPI(
    title="CropSence API",
    description="Plant disease classification API powered by DenseNet169.",
    version="1.0.0",
    lifespan=lifespan,
)

# Update this list if your frontend runs on another origin/port.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "CropSence API is running", "docs": "/docs"}

@app.get("/health")
def health():
    return {
        "status": "healthy" if model is not None else "not_ready",
        "model_loaded": model is not None,
        "class_count": len(class_names) if class_names else 0,
    }

@app.get("/classes")
def get_classes():
    if class_names is None:
        raise HTTPException(status_code=503, detail="Class mapping is not loaded.")
    return {"count": len(class_names), "classes": class_names}

@app.post("/validate-image")
async def validate_uploaded_image(file: UploadFile = File(...)):
    content = await file.read()
    result = validate_image(content, file.filename or "")
    return result

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if model is None or class_names is None:
        raise HTTPException(status_code=503, detail="Prediction model is not ready.")

    content = await file.read()
    validation = validate_image(content, file.filename or "")
    if not validation["valid"]:
        raise HTTPException(status_code=400, detail=validation)

    try:
        result = predict_image(model, content, class_names)
        return {
            **result,
            "image_validation": validation,
            "disclaimer": (
                "CropSence provides AI-generated predictions for educational "
                "and research purposes. This is not a confirmed agricultural diagnosis."
            ),
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc

@app.post("/predict-with-gradcam")
async def predict_with_gradcam(file: UploadFile = File(...)):
    if model is None or class_names is None:
        raise HTTPException(status_code=503, detail="Prediction model is not ready.")

    content = await file.read()
    validation = validate_image(content, file.filename or "")
    if not validation["valid"]:
        raise HTTPException(status_code=400, detail=validation)

    try:
        prediction = predict_image(model, content, class_names)
        visual = generate_gradcam(model, content, prediction["predicted_index"])
        return {**prediction, "gradcam": visual, "image_validation": validation}
    except NotImplementedError as exc:
        raise HTTPException(status_code=501, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Grad-CAM failed: {exc}") from exc


handler = Mangum(app)
