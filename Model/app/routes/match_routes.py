from flask import Blueprint, request, jsonify
from app.utils.text_extractor import extract_text
from app.utils.preprocess import clean_text
from app.ml.matcher import analyze_match

match_bp = Blueprint("match", __name__)


@match_bp.route("/match", methods=["POST"])
def match_cv_jd():
    print("🔥 MATCH API CALLED")

    try:
        resume_text = request.form.get("resume_text", "")
        jd_text = request.form.get("jd_text", "")

        resume_file = request.files.get("resume")
        jd_file = request.files.get("jd")

        print("📄 Resume file:", resume_file.filename if resume_file else None)
        print("📄 JD file:", jd_file.filename if jd_file else None)

        if resume_file:
            resume_text = extract_text(resume_file)
        if jd_file:
            jd_text = extract_text(jd_file)

        print("📝 Resume text length:", len(resume_text))
        print("📝 JD text length:", len(jd_text))

        if not resume_text.strip() or not jd_text.strip():
            return jsonify({"error": "Empty resume or JD text"}), 400

        # Use raw text for skill extraction (better for multi-word skills)
        # Use cleaned text for TF-IDF similarity
        resume_clean = clean_text(resume_text)
        jd_clean = clean_text(jd_text)

        result = analyze_match(resume_clean, jd_clean)

        return jsonify({
            "similarity_score": result["similarity_score"],
            "score": result["score"],
            "skill_match_percent": result["skill_match_percent"],
            "similarity_text_score": result.get("similarity_text_score", 0),
            "experience_score": result.get("experience_score", 0),
            "matched_skills": result["matched_skills"],
            "missing_skills": result["missing_skills"],
            "matched_count": result.get("matched_count", 0),
            "missing_count": result.get("missing_count", 0),
            "jd_skill_count": result.get("jd_skill_count", 0),
            "eligible": result["eligible"],
            "feedback": result["feedback"],
            "resume_level": result.get("resume_level", "junior"),
            "jd_level": result.get("jd_level", "junior"),
            "breakdown": result.get("breakdown", {}),
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@match_bp.route("/match/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "service": "ai-matching"})
