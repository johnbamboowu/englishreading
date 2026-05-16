// 评分逻辑：关键词匹配
import { Question } from "@/data/books";

export interface ScoreResult {
  isCorrect: boolean;
  matchedKeywords: string[];
  feedback: string;
}

export function evaluateAnswer(
  question: Question,
  userAnswer: string
): ScoreResult {
  const answerLower = userAnswer.toLowerCase().trim();

  // 在用户回答中查找匹配的关键词
  const matchedKeywords = question.answerKeywords.filter((kw) =>
    answerLower.includes(kw.toLowerCase())
  );

  const isCorrect = matchedKeywords.length > 0;

  let feedback: string;
  if (isCorrect) {
    feedback = `太棒了！你说得对！`;
  } else if (answerLower.length < 2) {
    feedback = `再试一次，大声说出来！`;
  } else {
    feedback = `不太对哦，再想想？`;
  }

  return { isCorrect, matchedKeywords, feedback };
}