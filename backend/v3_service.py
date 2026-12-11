import ast
import json
import os
from pathlib import Path
import re
from typing import Optional
import urllib.error
import urllib.request
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np
from pydantic import BaseModel, Field
from scipy.sparse import csr_matrix, hstack

BASE_DIR = Path(__file__).resolve().parent
V3_DIR = BASE_DIR / "models_combined_4_v3"

BLEND_W_LR = 0.7
BLEND_W_HGB = 0.3
THRESHOLD = 0.50

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
DEFAULT_OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:1.5b")

SINK_RE = re.compile(
    r"\b(eval|exec|os\.system|subprocess|pickle\.loads|yaml\.load|strcpy|sprintf|gets|memcpy|SELECT\s+.+\+)\b",
    re.IGNORECASE,
)
IF_RE = re.compile(r"\bif\b")
LOOP_RE = re.compile(r"\b(for|while)\b")
LINE_HINT_RE = re.compile(
    r"\b(eval|exec|os\.system|subprocess\.(run|Popen|call)|pickle\.loads|yaml\.unsafe_load|strcpy|sprintf|gets)\b|(SELECT|INSERT|UPDATE|DELETE)\b.*\+",
    re.IGNORECASE,
)


def format_tagged_code(
    code: str,
    source_dataset: str = "unknown",
    language: str = "unknown",
    pair_role: Optional[str] = None,
) -> str:
  header = f"[SRC: {source_dataset or 'unknown'}] [LANG: {language or 'unknown'}]"
  if pair_role:
    header += f" [ROLE: {pair_role}]"
  return f"{header}\n{code}"


def extract_structural_matrix(
    codes: list[str], source_datasets: list[str]
) -> np.ndarray:
  feats = []
  for code, src in zip(codes, source_datasets):
    lines = code.splitlines() or [""]
    indents = [len(ln) - len(ln.lstrip(" \t")) for ln in lines if ln.strip()]
    max_indent = max(indents) if indents else 0
    sink_hits = len(SINK_RE.findall(code))
    try_hits = code.count("try:") + code.count("try {")
    if_hits = len(IF_RE.findall(code))
    loop_hits = len(LOOP_RE.findall(code))

    ast_ok, ast_nodes, ast_calls, ast_subscripts = 0, 0, 0, 0
    try:
      tree = ast.parse(code)
      ast_ok = 1
      for node in ast.walk(tree):
        ast_nodes += 1
        if isinstance(node, ast.Call):
          ast_calls += 1
        elif isinstance(node, ast.Subscript):
          ast_subscripts += 1
    except SyntaxError:
      pass

    s = src or ""
    feats.append([
        np.log1p(len(lines)),
        np.log1p(len(code)),
        max_indent / 16.0,
        sink_hits,
        try_hits,
        if_hits,
        loop_hits,
        ast_ok,
        np.log1p(ast_nodes),
        ast_calls,
        ast_subscripts,
        1.0 if s == "Data_3.csv" else 0.0,
        1.0 if s == "Data_4.csv" else 0.0,
    ])
  return np.array(feats, dtype=np.float64)


def heuristic_line_hints(code: str) -> list[int]:
  hints = []
  for idx, line in enumerate(code.splitlines(), start=1):
    if LINE_HINT_RE.search(line):
      hints.append(idx)
  return hints


def check_ollama_status(base_url: str = OLLAMA_BASE_URL) -> dict:
  try:
    req = urllib.request.Request(f"{base_url}/api/tags", method="GET")
    with urllib.request.urlopen(req, timeout=3) as resp:
      data = json.loads(resp.read().decode("utf-8"))
      models = [m.get("name") for m in data.get("models", []) if m.get("name")]
      return {"reachable": True, "models": models}
  except Exception as exc:
    return {"reachable": False, "models": [], "error": str(exc)}


def query_ollama_review(
    code: str,
    language: str,
    v3_result: dict,
    model: str = DEFAULT_OLLAMA_MODEL,
    base_url: str = OLLAMA_BASE_URL,
) -> dict:
  numbered_code = "\n".join(
      f"{i}: {line}" for i, line in enumerate(code.splitlines(), start=1)
  )
  prompt = (
      "You are a secure code reviewer. Analyze the snippet below and respond ONLY with valid JSON "
      'containing keys: "verdict" ("vulnerable" or "safe"), "cwe" (string), '
      '"explanation" (concise string), and "fixed_code" (string).\n\n'
      f"Language: {language}\n"
      f"Classifier Issue Probability: {v3_result['probability_issue_pct']}%\n"
      f"Heuristic Sink Lines: {v3_result['heuristic_line_hints']}\n\n"
      f"Code:\n{numbered_code}\n"
  )

  payload = json.dumps({
      "model": model,
      "prompt": prompt,
      "format": "json",
      "stream": False,
      "options": {"temperature": 0.1},
  }).encode("utf-8")

  req = urllib.request.Request(
      f"{base_url}/api/generate",
      data=payload,
      headers={"Content-Type": "application/json"},
      method="POST",
  )
  try:
    with urllib.request.urlopen(req, timeout=45) as resp:
      raw = json.loads(resp.read().decode("utf-8"))
      text = raw.get("response", "{}").strip()
      try:
        parsed = json.loads(text)
      except json.JSONDecodeError:
        parsed = {"raw_response": text}
      return {
          "status": "ok",
          "model": model,
          "review": parsed,
      }
  except urllib.error.URLError as exc:
    return {
        "status": "unreachable",
        "model": model,
        "error": f"Ollama connection failed at {base_url}: {exc.reason}",
    }
  except Exception as exc:
    return {
        "status": "error",
        "model": model,
        "error": str(exc),
    }


class V3ModelBundle:

  def __init__(self, artifacts_dir: Path = V3_DIR) -> None:
    self.word_vec = joblib.load(artifacts_dir / "word_tfidf.joblib")
    self.char_vec = joblib.load(artifacts_dir / "char_tfidf.joblib")
    self.scaler = joblib.load(artifacts_dir / "struct_scaler.joblib")
    self.svd = joblib.load(artifacts_dir / "tfidf_svd32.joblib")
    self.logreg = joblib.load(artifacts_dir / "tagged_logreg_struct.joblib")
    self.hgb = joblib.load(artifacts_dir / "hgb_struct_svd.joblib")
    self.pos_idx = list(self.logreg.classes_).index(1)

  def predict_one(
      self,
      code: str,
      source_dataset: str = "unknown",
      language: str = "unknown",
      pair_role: Optional[str] = None,
      threshold: float = THRESHOLD,
  ) -> dict:
    tagged = format_tagged_code(code, source_dataset, language, pair_role)
    struct_raw = extract_structural_matrix([code], [source_dataset])

    X_tfidf = hstack([
        self.word_vec.transform([tagged]),
        self.char_vec.transform([tagged]),
    ]).tocsr()

    X_lr = hstack([
        X_tfidf,
        csr_matrix(self.scaler.transform(struct_raw)),
    ]).tocsr()
    D_hgb = np.hstack([struct_raw, self.svd.transform(X_tfidf)])

    p_lr = float(self.logreg.predict_proba(X_lr)[0, self.pos_idx])
    p_hgb = float(self.hgb.predict_proba(D_hgb)[0, 1])
    prob_issue = BLEND_W_LR * p_lr + BLEND_W_HGB * p_hgb
    label = int(prob_issue >= threshold)

    return {
        "model_version": "v3",
        "dataset": "combined_4_datasets_clean",
        "label": label,
        "is_issue": bool(label == 1),
        "probability_issue": round(prob_issue, 4),
        "probability_issue_pct": round(prob_issue * 100, 2),
        "component_probs": {
            "tagged_logreg_struct": round(p_lr, 4),
            "hgb_struct_svd": round(p_hgb, 4),
        },
        "threshold": threshold,
        "heuristic_line_hints": heuristic_line_hints(code),
    }


app = FastAPI(title="COSXIA Vulnerability Classifier (v3 + Ollama)")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bundle = V3ModelBundle(V3_DIR)


class AnalyzeRequest(BaseModel):
  code: str = Field(..., min_length=1)
  source_dataset: str = "unknown"
  language: str = "unknown"
  pair_role: Optional[str] = None
  threshold: float = Field(default=THRESHOLD, ge=0.05, le=0.95)
  use_ollama: bool = True
  ollama_model: str = DEFAULT_OLLAMA_MODEL


@app.get("/health")
def health() -> dict:
  return {
      "status": "ok",
      "model_version": "v3",
      "dataset": "combined_4_datasets_clean",
      "artifacts_dir": str(V3_DIR),
      "ollama": check_ollama_status(),
  }


@app.post("/analyze")
def analyze(req: AnalyzeRequest) -> dict:
  result = bundle.predict_one(
      code=req.code,
      source_dataset=req.source_dataset,
      language=req.language,
      pair_role=req.pair_role,
      threshold=req.threshold,
  )
  if req.use_ollama:
    result["ollama"] = query_ollama_review(
        code=req.code,
        language=req.language,
        v3_result=result,
        model=req.ollama_model,
    )
  return result