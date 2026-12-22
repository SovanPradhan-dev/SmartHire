import re
from .skills_db import SKILLS_DB

# Aliases: shorthand / variant -> canonical skill name
ALIASES = {
    # JavaScript variants
    "js": "javascript",
    "node": "node.js",
    "nodejs": "node.js",
    "reactjs": "react",
    "react.js": "react",
    "nextjs": "next.js",
    "vuejs": "vue",
    "vue.js": "vue",
    "angularjs": "angular",
    "sveltejs": "svelte",

    # Cloud variants
    "gcp": "google cloud",
    "google cloud platform": "google cloud",
    "microsoft azure": "azure",

    # Database variants
    "postgres": "postgresql",
    "mongo": "mongodb",
    "sql server": "mssql",
    "ms sql": "mssql",

    # AI/ML variants
    "nlp": "natural language processing",
    "cv": "computer vision",
    "ml": "machine learning",
    "dl": "deep learning",
    "sklearn": "scikit-learn",

    # DevOps variants
    "k8s": "kubernetes",
    "cicd": "ci/cd",
    "iac": "terraform",

    # CS fundamentals
    "oop": "object oriented programming",
    "dsa": "data structures",
    "ai": "machine learning",

    # Testing variants
    "tdd": "unit testing",
    "bdd": "unit testing",

    # Others
    "restful": "rest api",
    "restful api": "rest api",
}

# Multi-word skills that should be treated as single units (order matters - longer first)
MULTI_WORD_SKILLS = sorted(
    [s for s in SKILLS_DB if " " in s],
    key=len,
    reverse=True,
)

SINGLE_WORD_SKILLS = sorted(
    [s for s in SKILLS_DB if " " not in s],
    key=len,
    reverse=True,
)


def normalize_text(text: str) -> str:
    """Lowercase and apply alias replacements."""
    text = text.lower().strip()
    for alias, actual in ALIASES.items():
        # Use word boundary replacement to avoid partial word corruption
        text = re.sub(r"\b" + re.escape(alias) + r"\b", actual, text)
    return text


def extract_skills(text: str) -> list:
    """
    Extract skills from text using:
    1. Alias normalization (JS -> javascript)
    2. Multi-word skill matching (longer phrases first)
    3. Single-word skill matching with word boundaries
    """
    text = normalize_text(text)
    found = set()

    # Match multi-word skills first (prevents "node" from matching inside "node.js")
    for skill in MULTI_WORD_SKILLS:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, text):
            found.add(skill)

    # Match single-word skills
    for skill in SINGLE_WORD_SKILLS:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, text):
            found.add(skill)

    return sorted(found)


def extract_skills_with_context(text: str) -> dict:
    """
    Extract skills and return them categorized by frequency/context.
    Useful for weighting in scoring.
    """
    skills = extract_skills(text)
    return {
        "skills": skills,
        "count": len(skills),
    }
