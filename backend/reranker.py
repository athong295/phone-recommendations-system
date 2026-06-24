from sentence_transformers import CrossEncoder
# import numpy as np

class Reranker():
    def __init__(self, model_name: str):
        self.reranker = CrossEncoder(model_name, trust_remote_code=True)

    def __call__(self, query: str, records):
        # Combine query and records into pairs
        query_document_pairs = [(query, record["combined_information"]) for record in records]

        # Get scores from the reranker model
        print('RERANKING:')
        cross_attention_scores = self.reranker.predict(query_document_pairs, show_progress_bar=True)

        scores = cross_attention_scores

        # Sort records based on scores
        ranked_records = [record for _, record in sorted(zip(scores, records), key=lambda x: x[0], reverse=True)]
        ranked_scores = sorted(scores, reverse=True)
        
        # Convert scores to standard Python floats
        ranked_scores = [float(score) for score in ranked_scores]

        return ranked_scores, ranked_records
    