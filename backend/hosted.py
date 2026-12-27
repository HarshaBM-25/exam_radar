"""Render entry point. Only exposes the stateless PDF parser."""
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from server import extract

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ["FRONTEND_ORIGIN"].rstrip("/")],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)
app.post("/parse")(extract)


@app.get("/health")
def health():
    return {"status": "ok"}
