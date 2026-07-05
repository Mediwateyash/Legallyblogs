import textstat
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Mock database of existing legal texts for plagiarism checking
# In a real system, this would be a database query or a large corpus
EXISTING_LEGAL_TEXTS = [
    "The Constitution of India guarantees the right to equality under Article 14.",
    "Murder is defined under Section 300 of the Indian Penal Code.",
    "Contract is an agreement enforceable by law.",
    "Tort is a civil wrong for which the remedy is a common law action for unliquidated damages.",
    "Corporate social responsibility is mandatory for certain companies under the Companies Act, 2013."
]

def calculate_readability(text):
    """
    Calculates Flesch Reading Ease score.
    0-30: Very Confusing
    90-100: Very Easy
    """
    return textstat.flesch_reading_ease(text)

def check_plagiarism(new_text):
    """
    Checks cosine similarity against a mock database of legal texts.
    Returns a percentage (0-100).
    """
    if not new_text or not new_text.strip():
        return 0.0

    documents = [new_text] + EXISTING_LEGAL_TEXTS
    tfidf_vectorizer = TfidfVectorizer()
    tfidf_matrix = tfidf_vectorizer.fit_transform(documents)
    
    # Calculate cosine similarity of the new text (index 0) against all others
    cosine_sim = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])
    
    # Return the maximum similarity found (most similar existing text)
    if cosine_sim.size > 0:
        max_similarity = cosine_sim.max()
        return round(max_similarity * 100, 2)
    
    return 0.0
