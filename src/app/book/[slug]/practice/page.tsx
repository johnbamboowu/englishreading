import { books } from "@/data/books";
import VoiceQuiz from "@/components/VoiceQuiz";
import Link from "next/link";

export default async function PracticePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = books.find((b) => b.slug === slug);

  if (!book) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <p>绘本未找到</p>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-indigo-800">
          {book.title} - 互动练习
        </h1>
        <Link
          href={`/book/${book.slug}`}
          className="text-indigo-500 hover:text-indigo-700"
        >
          ← 返回阅读
        </Link>
      </div>

      <VoiceQuiz questions={book.questions} />
    </main>
  );
}