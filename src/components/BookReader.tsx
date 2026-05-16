"use client";

import { useState } from "react";
import { BookPage } from "@/data/books";

interface BookReaderProps {
  pages: BookPage[];
}

export default function BookReader({ pages }: BookReaderProps) {
  const [currentPage, setCurrentPage] = useState(0);

  const goNext = () => {
    if (currentPage < pages.length - 1) setCurrentPage((p) => p + 1);
  };

  const goPrev = () => {
    if (currentPage > 0) setCurrentPage((p) => p - 1);
  };

  const page = pages[currentPage];

  return (
    <div className="flex flex-col items-center gap-6">
      {/* 页面内容 */}
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8 min-h-[320px] flex flex-col justify-center items-center text-center">
        <p className="text-2xl font-medium text-gray-800 leading-relaxed">
          {page.text}
        </p>
        <p className="text-lg text-gray-500 mt-2">{page.chineseText}</p>
        <span className="mt-4 text-sm text-gray-400">
          第 {page.pageNumber} 页 / 共 {pages.length} 页
        </span>
      </div>

      {/* 翻页按钮 */}
      <div className="flex gap-4">
        <button
          onClick={goPrev}
          disabled={currentPage === 0}
          className="px-6 py-2 rounded-full bg-gray-200 text-gray-700 font-medium disabled:opacity-40 hover:bg-gray-300 transition-colors"
        >
          ← 上一页
        </button>
        <button
          onClick={goNext}
          disabled={currentPage === pages.length - 1}
          className="px-6 py-2 rounded-full bg-indigo-500 text-white font-medium disabled:opacity-40 hover:bg-indigo-600 transition-colors"
        >
          下一页 →
        </button>
      </div>
    </div>
  );
}