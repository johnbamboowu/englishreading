"use client";

import { useState, useEffect, useRef } from "react";
import { Question } from "@/data/books";
import { createLiveController, LiveState } from "@/lib/speech";
import { evaluateAnswer } from "@/lib/scoring";

interface LiveQuizProps {
  questions: Question[];
}

const stateLabels: Record<LiveState, string> = {
  idle: "准备开始",
  asking: "正在读题...",
  waiting: "请开始回答",
  listening: "正在听你说话...",
  recognizing: "识别中...",
  feedback: "反馈中...",
  done: "练习完成",
};

const stateColors: Record<LiveState, string> = {
  idle: "bg-gray-100 text-gray-500",
  asking: "bg-indigo-100 text-indigo-700",
  waiting: "bg-amber-100 text-amber-700 animate-pulse",
  listening: "bg-green-100 text-green-700 animate-pulse",
  recognizing: "bg-amber-100 text-amber-700",
  feedback: "bg-blue-100 text-blue-700",
  done: "bg-green-500 text-white",
};

export default function LiveQuiz({ questions }: LiveQuizProps) {
  const [liveState, setLiveState] = useState<LiveState>("idle");
  const [results, setResults] = useState<
    { question: string; answer: string; correct: boolean }[]
  >([]);
  const [currentResult, setCurrentResult] = useState<{
    question: string;
    answer: string;
    correct: boolean;
    score: number;
    total: number;
  } | null>(null);
  const controllerRef = useRef<ReturnType<typeof createLiveController> | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.stop();
    };
  }, []);

  const handleStart = () => {
    setResults([]);
    setCurrentResult(null);

    const controller = createLiveController(questions, (q, answer) =>
      evaluateAnswer(q as Question, answer)
    );

    controller.onStateChange((s) => setLiveState(s));
    controller.onResult((r) => {
      setCurrentResult(r);
      setResults((prev) => [...prev, r]);
    });

    controllerRef.current = controller;
    controller.start();
  };

  const handleStop = () => {
    controllerRef.current?.stop();
    setLiveState("idle");
  };

  // 结果页面
  if (liveState === "done") {
    const totalCorrect = results.filter((r) => r.correct).length;
    return (
      <div className="text-center p-8">
        <h2 className="text-3xl font-bold text-amber-500 mb-4">
          练习完成！
        </h2>
        <p className="text-xl text-gray-700 mb-4">
          你答对了 {totalCorrect} / {questions.length} 题
        </p>
        <div className="mt-4 flex justify-center gap-1 mb-6">
          {[...Array(totalCorrect)].map((_, i) => (
            <span key={i} className="text-3xl">&#11088;</span>
          ))}
        </div>

        {/* 答题明细 */}
        <div className="text-left space-y-2 mt-4">
          {results.map((r, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl text-sm ${
                r.correct ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
              }`}
            >
              <div className="font-medium">{r.question}</div>
              <div className="text-gray-500 mt-1">
                你的回答：{r.answer || "（未回答）"}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleStart}
          className="mt-6 px-8 py-3 bg-green-500 text-white font-bold rounded-2xl hover:bg-green-600 transition-colors"
        >
          再来一次
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto text-center">
      {/* 状态指示 */}
      <div className="mb-6">
        <div
          className={`inline-block px-6 py-4 rounded-2xl text-lg font-bold transition-all ${stateColors[liveState]}`}
        >
          {stateLabels[liveState]}
        </div>
      </div>

      {/* 进度 */}
      {currentResult && liveState !== "idle" && (
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
              style={{
                width: `${(currentResult.score / currentResult.total) * 100}%`,
              }}
            />
          </div>
          <span className="text-sm text-gray-400">
            {results.length} / {questions.length} 题
          </span>
        </div>
      )}

      {/* 当前题目 */}
      {liveState !== "idle" && results.length < questions.length && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
          <p className="text-xl font-bold text-gray-800">
            {questions[results.length].question}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {questions[results.length].chineseHint}
          </p>
        </div>
      )}

      {/* 最近结果 */}
      {currentResult && liveState !== "idle" && (
        <div
          className={`mb-4 p-4 rounded-xl font-medium ${
            currentResult.correct
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {currentResult.correct ? "Correct!" : `Answer: ${questions[results.length - 1].answerKeywords[0]}`}
          {currentResult.answer && (
            <p className="text-sm mt-1 opacity-75">你说：{currentResult.answer}</p>
          )}
        </div>
      )}

      {/* 操作按钮 */}
      {liveState === "idle" ? (
        <button
          onClick={handleStart}
          className="px-8 py-4 bg-green-500 text-white font-bold text-xl rounded-2xl hover:bg-green-600 active:scale-95 transition-all"
        >
          开始 Live 对话
        </button>
      ) : (
        <button
          onClick={handleStop}
          className="px-8 py-3 bg-gray-400 text-white font-bold rounded-2xl hover:bg-gray-500 transition-colors"
        >
          停止
        </button>
      )}

      {/* 使用说明 */}
      {liveState === "idle" && (
        <div className="mt-6 text-sm text-gray-400 space-y-1">
          <p>系统会自动朗读每道题</p>
          <p>听到问题后直接用英语回答</p>
          <p>说完后系统自动识别并评分</p>
          <p>全程无需手动操作</p>
        </div>
      )}
    </div>
  );
}