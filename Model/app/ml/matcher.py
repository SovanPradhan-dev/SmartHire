import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .skill_extractor import extract_skills, extract_skills_with_context


def calculate_similarity(resume, jd):
    """Calculate cosine similarity using TF-IDF."""
    if not resume.strip() or not jd.strip():
        return 0.0
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        max_features=5000,
    )
    vectors = vectorizer.fit_transform([resume, jd])
    score = cosine_similarity(vectors)[0][1]
    return round(float(score * 100), 2)


def detect_experience_level(text: str) -> str:
    """Detect experience level based on years mentioned in text."""
    text_lower = text.lower()
    # Look for patterns like "5 years", "5+ years", "5 years of experience"
    year_patterns = re.findall(r"(\d+)\s*\+?\s*years?", text_lower)
    if year_patterns:
        max_years = max(int(y) for y in year_patterns)
        if max_years >= 5:
            return "senior"
        elif max_years >= 2:
            return "mid"
        else:
            return "junior"

    # Fallback: look for senior keywords
    senior_keywords = ["senior", "lead", "principal", "staff", "architect"]
    if any(kw in text_lower for kw in senior_keywords):
        return "senior"

    mid_keywords = ["mid", "intermediate", "associate"]
    if any(kw in text_lower for kw in mid_keywords):
        return "mid"

    return "junior"


def analyze_match(resume_text, jd_text):
    """
    Comprehensive resume-JD matching analysis.

    Returns dict with:
    - similarity_score: final weighted score (0-100)
    - score: alias for similarity_score
    - skill_match_percent: percentage of JD skills found in resume
    - matched_skills: list of skills found in both
    - missing_skills: list of JD skills not in resume
    - eligible: boolean (score >= 70)
    - feedback: actionable feedback string
    - breakdown: dict with sub-scores for transparency
    """
    resume_skills = set(extract_skills(resume_text))
    jd_skills = set(extract_skills(jd_text))

    matched_skills = sorted(resume_skills & jd_skills)
    missing_skills = sorted(jd_skills - resume_skills)

    # --- Skill Match Score (Primary: 60%) ---
    skill_match_percent = (
        (len(matched_skills) / len(jd_skills)) * 100 if jd_skills else 0
    )

    # --- Text Similarity Score (Secondary: 30%) ---
    similarity_score = calculate_similarity(resume_text, jd_text)

    # --- Experience Level Match (Tertiary: 10%) ---
    resume_level = detect_experience_level(resume_text)
    jd_level = detect_experience_level(jd_text)

    level_scores = {"junior": 1, "mid": 2, "senior": 3}
    resume_idx = level_scores.get(resume_level, 1)
    jd_idx = level_scores.get(jd_level, 1)

    # Experience score: 100 if equal or higher, 70 if one level below, 40 if two+ below
    if resume_idx >= jd_idx:
        experience_score = 100.0
    elif resume_idx == jd_idx - 1:
        experience_score = 70.0
    else:
        experience_score = 40.0

    # --- Weighted Final Score ---
    final_score = round(
        (0.60 * skill_match_percent)
        + (0.30 * similarity_score)
        + (0.10 * experience_score),
        2,
    )

    eligible = final_score >= 70

    # --- Generate Actionable Feedback ---
    feedback_parts = []

    if eligible:
        feedback_parts.append("Strong match for this role.")
    else:
        feedback_parts.append("Below threshold — improve missing skills to increase match score.")

    if missing_skills:
        missing_sample = missing_skills[:5]
        feedback_parts.append(
            f"Missing key skills: {', '.join(missing_sample)}"
            + (f" and {len(missing_skills) - 5} more" if len(missing_skills) > 5 else "")
        )

    if matched_skills:
        feedback_parts.append(
            f"Matched {len(matched_skills)} skill(s): {', '.join(matched_skills[:5])}"
        )

    if resume_level and jd_level and resume_idx < jd_idx:
        feedback_parts.append(
            f"Experience level: You appear {resume_level}-level, role requires {jd_level}-level."
        )

    feedback = " ".join(feedback_parts)

    return {
        "similarity_score": final_score,
        "score": final_score,
        "skill_match_percent": round(skill_match_percent, 2),
        "similarity_text_score": round(similarity_score, 2),
        "experience_score": round(experience_score, 2),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "matched_count": len(matched_skills),
        "missing_count": len(missing_skills),
        "jd_skill_count": len(jd_skills),
        "eligible": eligible,
        "feedback": feedback,
        "resume_level": resume_level,
        "jd_level": jd_level,
        "breakdown": {
            "skills": round(skill_match_percent, 2),
            "text_similarity": round(similarity_score, 2),
            "experience": round(experience_score, 2),
            "weights": {"skills": 0.60, "text": 0.30, "experience": 0.10},
        },
    }
