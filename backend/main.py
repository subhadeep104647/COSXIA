
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pathlib import Path
import joblib

# 1. INITIALIZE FASTAPI

app = FastAPI(
    title="NOVA Code Security API",
    description="AI-powered source code vulnerability detection",
    version="1.0.0"
)

# 2. CORS CONFIGURATION

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# 3. LOAD TRAINED MODEL

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "SySeVR_best_model.pkl"
VECTORIZER_PATH = BASE_DIR / "SySeVR_tfidf_vectorizer.pkl"

try:
    model = joblib.load(MODEL_PATH)
    tfidf = joblib.load(VECTORIZER_PATH)

    print("NOVA model loaded successfully!")

except Exception as e:
    raise RuntimeError(f"Model loading failed: {e}")


# =========================================
# 4. REQUEST SCHEMA
# =========================================

class CodeRequest(BaseModel):
    code: str = Field(min_length=1, max_length=200000)
    language: str = Field(default="unknown", max_length=50)


# =========================================
# 5. HEALTH CHECK
# =========================================

@app.get("/")
def home():
    return {
        "message": "NOVA Code Security API is running",
        "status": "online"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "vectorizer_loaded": tfidf is not None
    }


# =========================================
# 6. CODE PREPROCESSING
# =========================================

def prepare_code(code, language):

    language = language.strip().lower() or "unknown"

    return f"language_{language} {code}"


# =========================================
# 7. CODE ANALYSIS ENDPOINT
# =========================================

@app.post("/api/analyze")
def analyze_code(request: CodeRequest):

    try:

        code = request.code.strip()

        if not code:
            raise HTTPException(
                status_code=400,
                detail="Source code cannot be empty."
            )

        # Prepare source code exactly as during training
        processed_code = prepare_code(
            code,
            request.language
        )

        # TF-IDF transformation
        code_vector = tfidf.transform([processed_code])

        # Model prediction
        prediction = int(model.predict(code_vector)[0])

        # Map prediction
        result = (
            "Vulnerable" if prediction == 1
            else "Safe"
        )

        response = {
            "success": True,
            "prediction": prediction,
            "prediction_label": result,
            "language": request.language,
            "model": type(model).__name__,
            "code_lines": len(code.splitlines()),
            "analysis_type": "Binary Classification"
        }

        # Provide a probability only when supported
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(code_vector)[0]

            classes = list(model.classes_)
            vulnerable_index = classes.index(1)

            response["vulnerability_probability"] = round(
                float(probabilities[vulnerable_index]), 4
            )

        elif hasattr(model, "decision_function"):
            response["decision_score"] = float(
                model.decision_function(code_vector)[0]
            )

        return response

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Code analysis failed: {str(e)}"
        )
