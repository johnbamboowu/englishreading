import Link from "next/link";
import { books } from "@/data/books";

export default function Home() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center text-indigo-800 mb-2">
        英语口语互动阅读
      </h1>
      <p className="text-center text-gray-500 mb-8">
        Reading A-Z 分级阅读 · 语音互动练习
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {books.map((book) => (
          <Link
            key={book.slug}
            href={`/book/${book.slug}`}
            className="group block rounded-2xl bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-indigo-300"
          >
            <div className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-100 text-green-700">
                  {book.level}
                </span>
              </div>
              <h2 className="text-xl font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                {book.title}
              </h2>
              <p className="text-sm text-gray-500 mt-1">{book.description}</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-sm font-medium text-amber-600">
                  开始练习 →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}