from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from nlp_utils import calculate_readability, check_plagiarism

app = FastAPI()

class BlogContent(BaseModel):
    content: str

@app.get("/")
def read_root():
    return {"message": "LegalEagle ML Service is Running"}

@app.post("/analyze")
def analyze_blog(blog: BlogContent):
    try:
        readability_score = calculate_readability(blog.content)
        plagiarism_score = check_plagiarism(blog.content)
        
        return {
            "readability_score": readability_score,
            "plagiarism_score": plagiarism_score
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
