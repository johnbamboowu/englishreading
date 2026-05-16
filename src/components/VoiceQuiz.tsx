"use client";

import { useState, useCallback, useRef } from "react";
import { Question } from "@/data/books";
import { createStreamRecognizer, StreamRecognizer, speak } from "@/lib/speech";
import { evaluateAnswer } from "@/lib/scoring";

interface VoiceQuizProps {
  questions: Question[];
}

export default function VoiceQuiz({ questions }: VoiceQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [useTextInput, setUseTextInput] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const recognizerRef = useRef<StreamRecognizer | null>(null);

  const currentQuestion = questions[currentIndex];

  // 点击录音按钮
  const handleVoiceButton = useCallback(async () => {
    if (isRecording) {
      // 停止录音 → 等讯飞返回最终结果（通常 < 1秒）
      setIsRecording(false);
      setIsRecognizing(true);
      try {
        const result = await recognizerRef.current!.stop();
        setUserAnswer(result.transcript);
        const evaluation = evaluateAnswer(currentQuestion, result.transcript);
        setFeedback(evaluation.feedback);
        setIsCorrect(evaluation.isCorrect);
        setAnswered(true);
        if (evaluation.isCorrect) setScore((s) => s + 1);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "未知错误";
        setErrorMsg(msg);
      } finally {
        setIsRecognizing(false);
      }
    } else {
      // 开始实时录音+识别
      setErrorMsg("");
      try {
        const recognizer = createStreamRecognizer();
        recognizerRef.current = recognizer;
        await recognizer.start();
        setIsRecording(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "未知错误";
        setErrorMsg(msg);
      }
    }
  }, [isRecording, currentQuestion]);

  const handleTextSubmit = () => {
    if (!userAnswer.trim()) return;
    setErrorMsg("");
    const evaluation = evaluateAnswer(currentQuestion, userAnswer);
    setFeedback(evaluation.feedback);
    setIsCorrect(evaluation.isCorrect);
    setAnswered(true);
    if (evaluation.isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setUserAnswer("");
      setFeedback("");
      setAnswered(false);
      setIsCorrect(false);
      setErrorMsg("");
    } else {
      setShowResults(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setUserAnswer("");
      setFeedback("");
      setAnswered(false);
      setIsCorrect(false);
      setErrorMsg("");
    }
  };

  const handleReadQuestion = async () => {
    await speak(currentQuestion.question, "en-US", 0.8);
  };

  if (showResults) {
    return (
      <div className="text-center p-8">
        <h2 className="text-3xl font-bold text-amber-500 mb-4">
          练习完成！
        </h2>
        <p className="text-xl text-gray-700">
          你答对了 {score} / {questions.length} 题
        </p>
        <div className="mt-6 flex justify-center gap-1">
          {[...Array(score)].map((_, i) => (
            <span key={i} className="text-3xl">&#11088;</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* 进度条 */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div
          className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* 题目导航 */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="px-4 py-1.5 rounded-full bg-gray-200 text-gray-600 text-sm font-medium disabled:opacity-30 hover:bg-gray-300 transition-colors"
        >
          上一题
        </button>
        <span className="text-sm text-gray-400">
          第 {currentIndex + 1} / {questions.length} 题
        </span>
        {answered ? (
          <button
            onClick={handleNext}
            className="px-4 py-1.5 rounded-full bg-amber-400 text-gray-800 text-sm font-bold hover:bg-amber-500 transition-colors"
          >
            {currentIndex < questions.length - 1 ? "下一题" : "查看结果"}
          </button>
        ) : (
          <span className="px-4 py-1.5 text-sm text-gray-300">下一题</span>
        )}
      </div>

      {/* 问题卡片 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
        <div className="flex justify-end mb-4">
          <button
            onClick={handleReadQuestion}
            className="px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200 transition-colors"
          >
            &#128266; 朗读问题
          </button>
        </div>

        <h3 className="text-xl font-bold text-gray-800 mb-2">
          {currentQuestion.question}
        </h3>
        <p className="text-sm text-gray-500">{currentQuestion.chineseHint}</p>
      </div>

      {/* 错误信息 */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 输入区域 */}
      <div className="space-y-3">
        {useTextInput ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !answered && handleTextSubmit()}
              placeholder="输入你的答案..."
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-400 focus:outline-none text-lg"
            />
            <button
              onClick={handleTextSubmit}
              disabled={answered}
              className="px-6 py-3 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 disabled:opacity-40 transition-colors"
            >
              提交
            </button>
          </div>
        ) : (
          <button
            onClick={handleVoiceButton}
            disabled={isRecognizing}
            className={`w-full py-6 rounded-2xl font-bold text-xl transition-all ${
              isRecording
                ? "bg-red-500 text-white animate-pulse border-4 border-red-300 active:bg-red-700"
                : isRecognizing
                ? "bg-amber-100 text-amber-700"
                : "bg-green-500 text-white hover:bg-green-600 active:scale-95"
            }`}
          >
            {isRecording
              ? "点击停止录音"
              : isRecognizing
              ? "识别中..."
              : "点击开始说话"}
          </button>
        )}

        {/* 切换输入方式 */}
        <div className="text-center">
          <button
            onClick={() => setUseTextInput(!useTextInput)}
            className="text-sm text-indigo-400 hover:text-indigo-600 underline"
          >
            {useTextInput ? "改用语音回答" : "改用文字回答"}
          </button>
        </div>
      </div>

      {/* 用户回答展示 */}
      {userAnswer && (
        <div className="mt-4 bg-gray-50 rounded-xl p-3 text-center text-gray-700">
          你的回答：{userAnswer}
        </div>
      )}

      {/* 反馈 */}
      {answered && (
        <div
          className={`mt-4 p-4 rounded-xl text-center font-bold text-lg ${
            isCorrect
              ? "bg-green-50 text-green-700 border-2 border-green-200"
              : "bg-red-50 text-red-700 border-2 border-red-200"
          }`}
        >
          {feedback}
        </div>
      )}

    </div>
  );
}