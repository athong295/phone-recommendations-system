import argparse

import pandas as pd
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from retriever import Retriever
from reranker import Reranker

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserQueryDto(BaseModel):
    query: str

rag = None
reranker = None
df_indexed = None  # Dùng DataFrame đã được set index sẵn

@app.post("/api/search")
def recommend(data: UserQueryDto):
    query = data.query
    
    records = rag.vector_search(query)
    scores, ranked_records = reranker(query, records)
    
    print(ranked_records)
    
    response = []
    for record in ranked_records:
        rec_id = int(record["_id"])
        print(df_indexed.at[rec_id, "special_price"], rec_id)
        current_price = df_indexed.at[rec_id, "special_price"]
        if current_price == 0:
            current_price = df_indexed.at[rec_id, "price"]
        
        if rec_id in df_indexed.index:
            response.append({
                "name": df_indexed.at[rec_id, "name"],
                "url": df_indexed.at[rec_id, "url"],
                "current_price": int(current_price)
            })
        else:
            # Xử lý fallback nếu không tìm thấy ID trong CSV
            response.append({
                "name": "Sản phẩm không tồn tại hoặc đã bị xóa",
                "url": "#",
                "current_price": -1
            })
            
    return response

def main(args):
    global rag, reranker, df_indexed
    
    rag = Retriever(type='chromadb', embeddingName=args.embedding_model)
    reranker = Reranker(model_name=args.reranker)
    
    # Đọc CSV và SET INDEX NGAY TỪ ĐẦU
    df = pd.read_csv("./dataset/cellphones.csv")
    df_indexed = df.set_index("id") 
    
    uvicorn.run(app, host="127.0.0.1", port=8000)


if __name__ == "__main__": 
    parser = argparse.ArgumentParser(description="Arguments for serve.py")

    # model_group = parser.add_argument_group("Model Option")
    # model_group.add_argument('-m','--mode', type=str, choices=['online', 'offline'], default='offline', help='Choose either online or offline mode system')
    # model_group.add_argument('-n','--model_name', type=str, default='gemini', help='Define name of LLM model to use')
    # model_group.add_argument('-e','--model_engine', type=str, default='ollama', help='Define model engine of LLM model (Optional)')
    # model_group.add_argument('-v','--model_version', type=str, required=True, help='Define model version of LLM model (Optional)')

    feature_group = parser.add_argument_group("Feature Option")
    feature_group.add_argument('--db', type=str, choices=['qdrant', 'mongodb', 'chromadb'], default='chromadb', help='Choose type of vector store database')
    feature_group.add_argument('--embedding_model', type=str, default='intfloat/multilingual-e5-base', help='Declare what embedding model to use for RAG')
    feature_group.add_argument('--reranker', type=str, default='cross-encoder/mmarco-mMiniLMv2-L12-H384-v1', help='Declare name of CrossEncoder ReRanker')

    args = parser.parse_args()
    main(args)
