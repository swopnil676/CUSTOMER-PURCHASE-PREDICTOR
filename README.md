# 🛒 Customer Purchase Predictor

An end-to-end Machine Learning project that predicts whether an online visitor is likely to make a purchase based on their browsing behavior, website engagement, and session-related activities.

The project uses a trained Machine Learning classification model and a FastAPI backend to provide real-time purchase predictions through a REST API.

## 📸 Application Preview

<!-- Add your application screenshot inside the repository and update the image path below. -->

<img width="1675" height="912" alt="image" src="https://github.com/user-attachments/assets/831b55fa-8c7b-4f6e-a77a-aec1fd8c3d38" />


## 🚀 Live Application

**Try the application here:**

🔗 [Customer Purchase Predictor](https://customer-purchase-predictor-1.onrender.com/)

## ✨ Features

- Predicts whether a website visitor is likely to make a purchase.
- Uses browsing behavior and session-related features.
- Machine Learning model trained using Scikit-learn.
- Data preprocessing and feature engineering.
- Model evaluation and performance comparison.
- Hyperparameter tuning and cross-validation.
- FastAPI-powered REST API.
- Probability-based prediction results.
- Interactive web application.

## 🧠 Machine Learning Workflow

1. Data Collection
2. Exploratory Data Analysis (EDA)
3. Data Cleaning and Preprocessing
4. Feature Engineering
5. Correlation Analysis
6. Train-Test Split
7. Model Training
8. Model Evaluation
9. Cross-Validation
10. Hyperparameter Tuning
11. Model Saving and Deployment

## 📊 Dataset Features

The model uses the following types of input features:

- **Administrative:** Administrative page visits and duration.
- **Informational:** Informational page visits and duration.
- **Product Related:** Product-related page visits and duration.
- **Engagement Metrics:** Bounce Rates, Exit Rates, and Page Values.
- **Session Information:** Month, Weekend, and Special Day.
- **Visitor Information:** Visitor Type.
- **Technical Information:** Operating Systems, Browser, Region, and Traffic Type.

**Target Variable:** `Revenue`

- `True` – Visitor completed a purchase.
- `False` – Visitor did not complete a purchase.

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Data Analysis | Pandas, NumPy |
| Data Visualization | Matplotlib, Seaborn |
| Machine Learning | Scikit-learn |
| Model Persistence | Joblib |
| Backend | FastAPI |
| API Server | Uvicorn |
| Deployment | Render |
| Development Tools | VS Code, Jupyter Notebook, Git, GitHub |

## 📂 Project Structure

```text
CUSTOMER-PURCHASE-PREDICTOR/
│
├── Artifacts/
│   ├── best_model.pkl
│   └── model_info.pkl
│
├── images/
│   └── application-preview.png
│
├── notebooks/
│   └── model_training.ipynb
│
├── static/
│   └── index.html
│
├── main.py
├── requirements.txt
├── .gitignore
└── README.md
```

*Note: Update the structure above if your actual repository uses different filenames or folders.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/swopnil676/CUSTOMER-PURCHASE-PREDICTOR.git
```

### 2. Navigate to the Project Directory

```bash
cd CUSTOMER-PURCHASE-PREDICTOR
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

**Windows:**

```bash
venv\Scripts\activate
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the FastAPI Application

```bash
uvicorn main:app --reload
```

The application will be available at:

```text
http://127.0.0.1:8000
```

## 🔌 API Documentation

FastAPI provides interactive API documentation.

After starting the application, visit:

- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc
- **Health Check:** http://127.0.0.1:8000/health

### Prediction Endpoint

```http
POST /predict
```

The endpoint accepts visitor session information and returns a purchase prediction with its probability.

## 📈 Prediction Output

Example response:

```json
{
  "purchase_prediction": false,
  "result": "Purchase Unlikely",
  "purchase_probability": 0.44
}
```

*The prediction probability and result depend on the input features and the trained model.*

## 🎯 Project Objective

The main objective of this project is to apply Machine Learning techniques to understand online visitor behavior and predict purchase intentions.

This type of prediction can help e-commerce businesses identify potential customers, understand visitor engagement, and make data-driven decisions to improve conversion rates.

## 👨‍💻 Author

**Swopnil Biswas**

- GitHub: [@swopnil676](https://github.com/swopnil676)

---

⭐ If you find this project useful, consider giving the repository a star!
