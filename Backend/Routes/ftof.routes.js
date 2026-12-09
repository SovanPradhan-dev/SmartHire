import express from "express";
import mongoose from "mongoose";
import auth from "../Middleware/auth.js";
import ftofmodel from "../Model/ftof.model.js";
import Score from "../Model/score.model.js";

const router = express.Router();
const difficulties = ["easy", "medium", "hard"];

function scoreAnswer(question, answer) {
  const normalizedAnswer = ` ${
    answer
      .toLocaleLowerCase()
      .normalize("NFKC")
      .match(/[\p{L}\p{N}]+/gu)
      ?.join(" ") || ""
  } `;
  const keywords = Array.isArray(question.keywords)
    ? question.keywords.filter((keyword) => typeof keyword === "string" && keyword.trim())
    : [];
  const matchedKeywords = keywords.filter((keyword) => {
    const normalizedKeyword = keyword
      .toLocaleLowerCase()
      .normalize("NFKC")
      .match(/[\p{L}\p{N}]+/gu)
      ?.join(" ");
    return normalizedKeyword && normalizedAnswer.includes(` ${normalizedKeyword} `);
  });
  const score = keywords.length
    ? Math.min(10, Math.round((matchedKeywords.length / keywords.length) * 10))
    : 0;
  const missingKeywords = keywords.filter((keyword) => !matchedKeywords.includes(keyword));
  const feedback =
    score >= 8
      ? "Strong answer — you covered the key concepts."
      : score >= 5
        ? "Good start. Add a little more detail to strengthen your answer."
        : score > 0
          ? "You touched on some relevant ideas. Review the key concepts and try to explain how they connect."
          : "Try again with a clearer explanation that addresses the main concepts.";

  return {
    score,
    feedback,
    matchedKeywords,
    missingKeywords,
    correctAnswer: question.answer,
  };
}

router.get("/getques", async (req, res) => {
  try {
    const count = req.query.count === undefined ? 10 : Number(req.query.count);
    const topic = typeof req.query.topic === "string" ? req.query.topic.trim() : "";
    const difficulty =
      typeof req.query.difficulty === "string" ? req.query.difficulty : "";

    if (count < 1 || count > 10) {
      return res.status(400).json({ message: "Question count must be between 1 and 10." });
    }
    if (difficulty && !difficulties.includes(difficulty)) {
      return res.status(400).json({ message: "Choose a valid difficulty." });
    }

    const match = {};
    if (topic && topic !== "All topics") {
      const escapedTopic = topic.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      match.topic = { $regex: escapedTopic, $options: "i" };
    }
    if (difficulty) match.difficulty = difficulty;

    const questions = await ftofmodel.aggregate([
      { $match: match },
      { $sample: { size: count } },
      { $project: { question: 1, topic: 1, difficulty: 1 } },
    ]);

    return res.json(questions);
  } catch (err) {
    console.error("Failed to fetch voice interview questions:", err);
    return res.status(500).json({ message: "Failed to fetch interview questions." });
  }
});

router.post("/evaluate", auth, async (req, res) => {
  try {
    const { questionId, answer } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ message: "A valid question is required." });
    }
    if (typeof answer !== "string" || answer.length > 3000) {
      return res.status(400).json({ message: "Answer must be text under 3,000 characters." });
    }

    const question = await ftofmodel.findById(questionId).select("answer keywords");
    if (!question) {
      return res.status(404).json({ message: "Question not found." });
    }

    return res.json({
      success: true,
      data: scoreAnswer(question, answer),
    });
  } catch (err) {
    console.error("Failed to evaluate voice interview answer:", err);
    return res.status(500).json({ message: "Answer evaluation failed." });
  }
});

router.patch("/submit", auth, async (req, res) => {
  try {
    const { answers } = req.body || {};
    if (!Array.isArray(answers) || answers.length < 1 || answers.length > 10) {
      return res.status(400).json({ message: "Submit between 1 and 10 interview answers." });
    }
    if (
      answers.some(
        (answer) =>
          !answer ||
          !mongoose.Types.ObjectId.isValid(answer.questionId) ||
          typeof answer.answer !== "string" ||
          answer.answer.length > 3000
      )
    ) {
      return res.status(400).json({ message: "Each answer must include a valid question and text under 3,000 characters." });
    }

    const questionIds = answers.map((answer) => answer.questionId);
    if (new Set(questionIds.map(String)).size !== questionIds.length) {
      return res.status(400).json({ message: "An interview cannot contain duplicate questions." });
    }

    const questions = await ftofmodel
      .find({ _id: { $in: questionIds } })
      .select("answer keywords");
    if (questions.length !== answers.length) {
      return res.status(404).json({ message: "One or more interview questions could not be found." });
    }
    const answersByQuestion = new Map(
      answers.map((answer) => [String(answer.questionId), answer.answer])
    );
    const score = questions.reduce(
      (total, question) =>
        total + scoreAnswer(question, answersByQuestion.get(String(question._id))).score,
      0
    );

    const updatedScore = await Score.findOneAndUpdate(
      { userId: req.user.userId },
      { $set: { score_inter: score }, $setOnInsert: { userId: req.user.userId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.json({
      success: true,
      message: "Interview score saved.",
      data: updatedScore,
    });
  } catch (err) {
    console.error("Failed to save voice interview score:", err);
    return res.status(500).json({ message: "Failed to save interview score." });
  }
});

export default router;
