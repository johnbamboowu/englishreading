import { books } from "@/data/books";
import BookReader from "@/components/BookReader";
import Link from "next/link";

export default async function BookPage({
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
        <h1 className="text-2xl font-bold text-indigo-800">{book.title}</h1>
        <div className="flex gap-2">
          <Link
            href={`/book/${book.slug}/live`}
            className="px-5 py-2 rounded-full bg-green-500 text-white font-bold hover:bg-green-600 transition-colors"
          >
            Live 对话
          </Link>
          <Link
            href={`/book/${book.slug}/practice`}
            className="px-5 py-2 rounded-full bg-amber-400 text-gray-800 font-bold hover:bg-amber-500 transition-colors"
          >
            手动练习
          </Link>
        </div>
      </div>

      <BookReader pages={book.pages} />
    </main>
  );
}