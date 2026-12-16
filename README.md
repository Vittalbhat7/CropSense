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

`Input (224 × 224 × 3) → DenseNet169 → Global Average Pooling → Batch Normalization → Dense (256,
