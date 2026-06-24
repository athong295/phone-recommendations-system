import pandas as pd
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import argparse
import os

class DataNotFoundError(Exception):
    def __init__(self):
        super().__init__(f"Please make sure you have valid CSV file")


def csv_exists(file_name: str) -> bool:
    if not file_name.endswith(".csv"):
        raise ValueError("Filename must end with .csv")
    return os.path.isfile(file_name)


def load_csv_to_chromadb(csv_path: str, persist_dir: str = "./chroma_db", model_name: str = "intfloat/multilingual-e5-base"):
    if csv_exists(file_name=csv_path):
        raw_df = pd.read_csv(csv_path)
    else:
        raise DataNotFoundError

    # df = df.drop(columns=['num_mflix_comments', 'runtime', 'poster', 'plot', 'awards', 'countries',
    #                     'plot_embedding', 'imdb', 'rated', 'metacritic', 'type'])
    df = raw_df.drop(columns=['id', 'url'])

    raw_df = raw_df.dropna()
    df = df.dropna()    # xóa các hàng có ít nhất 1 thuộc tính bị null

    # list_type_fields = ['genres', 'directors', 'writers', 'languages', 'cast']
    # for f in list_type_fields:
    #     df[f] = df[f].apply(lambda x: ', '.join(x))

    df['combined_info'] = df.apply(lambda row: '; '.join(f'{col}: {row[col]}' for col in df.columns), axis=1)

    model = SentenceTransformer(model_name, trust_remote_code=True)
    embeddings = model.encode(df['combined_info'].tolist(), batch_size=64, show_progress_bar=True)

    # metadatas = df[["id", "name", "url"]].to_dict(orient="records")

    client = chromadb.PersistentClient(path=persist_dir)
    if '/' in model_name:
        collection_name = model_name.split('/')[1]
    else:
        collection_name = model_name
    collection = client.create_collection(name=collection_name) #

    collection.add(
        # ids=df.index.astype(str).tolist(),
        ids=raw_df["id"].astype(str).tolist(),
        documents=df['combined_info'].tolist(),
        embeddings=embeddings.tolist(),
        # metadatas=metadatas
    )

    print(f"{len(df)} items added to collection `{collection_name}`.")


if __name__ == "__main__":

    parser = argparse.ArgumentParser(description="Arguments to embedding csv data to chromadb vector store")
    parser.add_argument("--csv_path", type=str, required=True, help="Declare CSV data file to embedding.")
    parser.add_argument("--persist_dir", type=str, default="./chroma_db", help="Default directory to store chromadb vector store.")
    parser.add_argument("--model_name", type=str, default="intfloat/multilingual-e5-base", help="Choose model to embedding.")

    args = parser.parse_args()
    load_csv_to_chromadb(csv_path=args.csv_path, persist_dir=args.persist_dir, model_name=args.model_name)
