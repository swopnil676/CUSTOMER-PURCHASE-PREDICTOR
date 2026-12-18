from fastapi import FastAPI
from pydantic import BaseModel, Field, field_validator
from typing import Literal
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import pandas as pd
import joblib


ml_model = {}


# Model Lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):

    ml_model["model"] = joblib.load("Artifacts/best_model.pkl")
    ml_model["model_info"] = joblib.load("Artifacts/model_info.pkl")

    ml_model["features"] = ml_model["model_info"]["features"]
    ml_model["target"] = ml_model["model_info"]["target"]
    ml_model["model_name"] = ml_model["model_info"]["model_name"]

    yield

    ml_model.clear()


app = FastAPI(
    title="Customer Purchase Prediction API",
    description="Predict whether a website visitor will make a purchase.",
    version="1.0.0",
    lifespan=lifespan
)


# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Input Features
class CustomerData(BaseModel):
    # Numerical Features
    Administrative: int = Field(ge=0)
    Administrative_Duration: float = Field(ge=0)
    Informational: int = Field(ge=0)
    Informational_Duration: float = Field(ge=0)
    ProductRelated: int = Field(ge=0)
    ProductRelated_Duration: float = Field(ge=0)

    BounceRates: float = Field(ge=0, le=1)
    ExitRates: float = Field(ge=0, le=1)
    SpecialDay: float = Field(ge=0, le=1)

    OperatingSystems: int = Field(ge=1)
    Browser: int = Field(ge=1)
    Region: int = Field(ge=1)
    TrafficType: int = Field(ge=1)

    # Categorical Features
    Month: Literal[
        "Jan", "Feb", "Mar", "Apr", "May", "June",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ]

    VisitorType: Literal[
        "Returning_Visitor",
        "New_Visitor",
        "Other"
    ]

    Weekend: bool


    # Custom Validators
    @field_validator("Administrative", "Informational", "ProductRelated")
    @classmethod
    def validate_page_counts(cls, value):
        if value < 0:
            raise ValueError("Page counts cannot be negative")
        return value


# Response Schemas
class HealthResponse(BaseModel):
    status: str
    message: str


class PredictionResponse(BaseModel):
    purchase_prediction: bool
    result: str
    purchase_probability: float


# API Endpoints
@app.get("/health", response_model=HealthResponse)
def health():

    return {
        "status": "OK",
        "message": "Customer Purchase Prediction API is running"
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(data: CustomerData):
    input_df = pd.DataFrame([data.model_dump()])

    # Ensure correct feature order
    input_df = input_df[ml_model["features"]]

    prediction = ml_model["model"].predict(input_df)[0]

    probabilities = ml_model["model"].predict_proba(input_df)[0]

    positive_index = list(ml_model["model"].classes_).index(True)

    purchase_probability = float(probabilities[positive_index])

    return {
        "purchase_prediction": bool(prediction),
        "result": "Purchase Likely" if prediction else "Purchase Unlikely",
        "purchase_probability": purchase_probability
    }
    

# Static Frontend
app.mount(
    "/",
    StaticFiles(directory="static", html=True),
    name="static"
)