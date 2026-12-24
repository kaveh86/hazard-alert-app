from fastapi import FastAPI

app = FastAPI(title="Hazard Alert API")

@app.get("/health")
def health():
    return {"status":"ok"}