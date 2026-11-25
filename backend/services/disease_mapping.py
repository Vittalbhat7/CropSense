import json
from pathlib import Path

def load_class_names(json_path: str | Path) -> list[str]:
    path = Path(json_path)
    if not path.is_file():
        raise FileNotFoundError(f"Class mapping file not found: {path}")

    with path.open("r", encoding="utf-8") as file:
        names = json.load(file)

    if not isinstance(names, list) or not all(isinstance(name, str) for name in names):
        raise ValueError("class_names_38.json must contain a JSON array of strings.")
    if len(names) != 38:
        raise ValueError(f"Expected 38 class names, found {len(names)}.")
    if len(set(names)) != len(names):
        raise ValueError("Class mapping contains duplicate class names.")

    # Preserve the JSON array order exactly; never sort this list.
    return names

def split_class_name(class_name: str) -> dict:
    """Create readable plant/disease fields while retaining the raw class."""
    parts = class_name.split("___", 1)
    if len(parts) != 2:
        return {"class_name": class_name, "plant": "Unknown", "disease": class_name}

    plant_raw, disease_raw = parts
    plant = plant_raw.replace("_(including_sour)", "").replace("_(maize)", " (Maize)")
    plant = plant.replace("Pepper,_bell", "Bell Pepper").replace("_", " ").strip()

    disease = disease_raw.replace("_", " ").strip()
    disease = " ".join(disease.split())
    return {"class_name": class_name, "plant": plant, "disease": disease}
