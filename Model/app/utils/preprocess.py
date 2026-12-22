import re
from nltk.corpus import stopwords

STOPWORDS = set(stopwords.words("english"))


def clean_text(text: str) -> str:
    """
    Clean text for TF-IDF similarity calculation.
    Preserves alphanumeric characters, spaces, and common tech symbols (+, #, ., -).
    Removes stopwords and short words.
    """
    text = text.lower()
    # Keep letters, numbers, spaces, and tech-relevant symbols
    text = re.sub(r"[^a-zA-Z0-9\s\+\#\.\-]", " ", text)
    words = text.split()
    words = [w for w in words if w not in STOPWORDS and len(w) > 1]
    return " ".join(words)
