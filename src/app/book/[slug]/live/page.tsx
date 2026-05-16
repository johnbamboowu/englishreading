import { books } from "@/data/books";
import LiveQuiz from "@/components/LiveQuiz";
import Link from "next/link";

export default async function LivePage({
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
          {book.title} - Live 对话
        </h1>
        <Link
          href={`/book/${book.slug}/practice`}
          className="text-indigo-500 hover:text-indigo-700"
        >
          手动模式 →
        </Link>
      </div>

      <LiveQuiz questions={book.questions} />
    </main>
  );
}