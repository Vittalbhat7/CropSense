# 🌱 CropSense – Explainable Deep Learning for Crop Disease Detection

**CropSense** is a deep-learning-based plant disease screening platform that identifies potential diseases from leaf images. It combines deep learning, computer vision, transfer learning and Explainable AI (XAI) to provide disease predictions along with visual explanations.

The project aims to make preliminary crop disease identification more accessible through a web application and a publicly accessible prediction API.

##  Live Demo

**Try CropSense:** https://main.d2lxmbig6n0c0e.amplifyapp.com/

Upload a leaf image and explore disease predictions, confidence scores, alternative predictions and Grad-CAM visualizations.

##  API Documentation

**FastAPI Swagger Documentation:** https://7sorzat9e0.execute-api.ap-south-1.amazonaws.com/docs

The interactive API documentation allows developers to:
- Explore available API endpoints.
- Understand request parameters and responses.
- Test API endpoints directly through Swagger UI.
- Integrate CropSense predictions into their own applications.

The goal is to make the plant disease prediction API publicly accessible so that developers, students and researchers can experiment with and integrate the model into their projects.

##  Project Objectives

- Develop a multi-class deep learning model for plant disease classification.
- Explore disease identification using both controlled and real-world leaf images.
- Combine PlantVillage and PlantDoc datasets to improve image diversity.
- Integrate Explainable AI using Grad-CAM.
- Build a web-based platform for image upload and disease prediction.
- Deploy the backend using Docker and AWS Lambda.
- Make the prediction API publicly accessible for developers and other users.

##  Key Features

- **38-Class Classification:** Supports 38 plant disease and healthy categories.
- **Image-Based Prediction:** Upload a leaf photograph to obtain a prediction.
- **Confidence Scores:** View model confidence and top alternative predictions.
- **Explainable AI:** Grad-CAM heatmaps highlight image regions influencing the prediction.
- **Disease Information:** Displays disease details and general prevention suggestions.
- **Web-Based Interface:** Easy-to-use interface for interacting with the model.
- **Prediction Report:** Option to download prediction reports.
- **Cloud Deployment:** Backend packaged with Docker and deployed using AWS Lambda.
- **Interactive API Documentation:** Explore and test endpoints using FastAPI Swagger UI.

##  Deep Learning Approach

Two deep learning model experiments were conducted during development.

| Model | Dataset | Accuracy |
|---|---|---:|
| CNN | PlantVillage | ~99.5% |
| DenseNet169 | PlantVillage + PlantDoc | **97.09%** |

The final combined-dataset experiment uses **DenseNet169 with ImageNet transfer learning**.

### Dataset Preparation

The combined dataset was prepared using PlantVillage and manually selected PlantDoc images.

| Dataset Details | Count |
|---|---:|
| Initial images | 56,657 |
| Images after duplicate removal | 56,612 |
| Training images | 39,628 |
| Validation images | 8,492 |
| Testing images | 8,492 |
| Supported classes | 38 |

Data preparation included:

- Manual removal of unsuitable images.
- Duplicate identification using MD5 hashing.
- Removal of redundant and cross-class conflicting images.
- Stratified train, validation and test splitting.

### Final Model Architecture

DenseNet169 was used as a pretrained feature extractor with a custom classification head.

**Architecture:**

`Input (224 × 224 × 3) → DenseNet169 → Global Average Pooling → Batch Normalization → Dense (256, ReLU) → Dropout (0.4) → Softmax (38 Classes)`

Training configuration:

- Optimizer: Adam
- Loss: Sparse Categorical Crossentropy
- Early Stopping
- Learning Rate Reduction
- ImageNet pretrained weights

##  Model Performance

The final DenseNet169 model achieved the following results on the held-out test dataset:

| Evaluation Metric | Result |
|---|---:|
| Test Accuracy | **97.09%** |
| Macro Precision | 95.69% |
| Macro Recall | 95.38% |
| Macro F1-Score | **95.52%** |
| Weighted F1-Score | 97.09% |
| Test Loss | 0.1141 |

The model was evaluated on 8,492 test images across 38 classes.

*Note: The ~99.5% CNN result and 97.09% DenseNet169 result belong to separate experiments with different dataset compositions and evaluation settings.*

##  Explainable AI – Grad-CAM

CropSense integrates **Gradient-weighted Class Activation Mapping (Grad-CAM)** to provide visual explanations for deep learning predictions.

It generates:

- Original leaf image.
- Grad-CAM heatmap.
- Heatmap overlay on the original image.

These visualizations help users inspect which image regions influenced the model's prediction.

##  Deployment & Cloud Architecture

CropSense uses a cloud-based deployment architecture to make the application accessible through the internet.

**Deployment workflow:**

`Frontend → AWS Amplify → API Gateway → AWS Lambda → Docker Container → FastAPI → DenseNet169 Model`

### Deployment Technologies

- **Docker:** Containerizes the Python backend and its dependencies.
- **Amazon ECR:** Stores the Docker container image.
- **AWS Lambda:** Runs the containerized backend for prediction requests.
- **Amazon API Gateway:** Exposes backend endpoints through HTTP APIs.
- **AWS Amplify:** Hosts the frontend application.

The deployment separates the frontend and backend, allowing the web application to communicate with the cloud-hosted prediction service.

##  Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Deep Learning Frameworks | TensorFlow, Keras |
| Architectures | DenseNet169, CNN |
| Data Processing | NumPy, Pandas |
| Evaluation | Scikit-learn |
| Explainable AI | Grad-CAM |
| Backend | FastAPI |
| API Documentation | Swagger UI |
| Frontend | HTML, CSS, JavaScript |
| Containerization | Docker |
| Container Registry | AWS ECR |
| Cloud Computing | AWS Lambda |
| API Management | Amazon API Gateway |
| Frontend Hosting | AWS Amplify |
| Training Environment | Kaggle Notebooks |

## System Architecture

CropSense follows a frontend–backend–deep learning model architecture.

1. User uploads a leaf image through the web interface.
2. Frontend sends the image to the backend through an HTTP API.
3. API Gateway forwards the request to AWS Lambda.
4. Lambda executes the containerized FastAPI backend.
5. Backend validates and preprocesses the image.
6. DenseNet169 generates the disease prediction.
7. The prediction service returns the predicted class, confidence and alternative predictions.
8. Grad-CAM generates a visual explanation.
9. The frontend displays the prediction and supporting information.

## 🔗 Project Links

| Resource | Link |
|---|---|
| Live Application | [CropSense Web App](https://main.d2lxmbig6n0c0e.amplifyapp.com/) |
| Backend API Documentation | [FastAPI Swagger UI](https://7sorzat9e0.execute-api.ap-south-1.amazonaws.com/docs) |
| GitHub Repository | <!-- Add repository URL here --> |

##  Future Improvements (soon)

- **Leaf Detection Model:** Introduce an object detection model to identify and localize leaves in complex images before disease classification.
- **More Disease Classes:** Expand support for additional crops and disease categories.
- **Dataset Expansion:** Include more diverse field images to improve generalization.
- **Model Fine-Tuning:** Explore fine-tuning and data augmentation strategies.
- **Mobile Optimization:** Optimize inference for mobile and resource-constrained devices.
- **Confidence Calibration:** Improve the reliability of model confidence scores.
- **Agricultural Expert Feedback:** Incorporate specialist feedback.
- **GIS Integration:** Explore geographical disease mapping as a separate extension.
- **API Expansion:** Improve API accessibility and provide more integration possibilities for developers.

## ⚠️ Limitations

- The model supports only the 38 categories represented in its training dataset.
- Test metrics are based on a random stratified split of the combined dataset, not a separate PlantDoc-only evaluation.
- Grad-CAM provides qualitative explanations and does not prove prediction correctness.
- Confidence scores are not calibrated probabilities.
- CropSense is an educational and research prototype, not a replacement for professional agricultural diagnosis.

##  Project Impact

CropSense explores how deep learning and Explainable AI can support accessible preliminary crop disease screening.

The project aligns with **UN Sustainable Development Goal 2 – Zero Hunger**, by exploring technology that may help improve disease awareness and support timely crop-protection decisions.

---

**CropSense – Making Crop Disease Screening More Accessible Through Deep Learning.**
