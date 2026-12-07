import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function BookDetailSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="h-6 w-28 rounded-full bg-slate-200" />
      <div className="mt-4 h-8 w-2/3 rounded bg-slate-200" />
      <div className="mt-2 h-5 w-1/3 rounded bg-slate-200" />
      <div className="mt-6 space-y-2.5">
        <div className="h-4 w-full rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-200" />
        <div className="h-4 w-4/5 rounded bg-slate-200" />
      </div>
    </div>
  );
}

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "Book not found."
              : `Failed to fetch book details (HTTP ${res.status})`
          );
        }
        const data = await res.json();
        setBook(data.data || data.book || data);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load book details.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        <span aria-hidden="true">&lt;-</span>
        <span>Back to catalog</span>
      </Link>

      {loading && <BookDetailSkeleton />}

      {!loading && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="font-medium text-rose-800">Unable to display book</p>
          <p className="mt-1 text-sm text-rose-600">{error}</p>
        </div>
      )}

      {!loading && !error && book && (
        <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {book.genre?.name || book.genreName || "Uncategorized"}
            </span>
            {typeof book.availableCopies === "number" && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {book.availableCopies} available
                {typeof book.totalCopies === "number" ? ` of ${book.totalCopies}` : ""}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {book.title}
          </h1>
          <p className="mt-1.5 text-base text-slate-600">By {book.author}</p>

          {book.description && (
            <p className="mt-6 leading-relaxed text-slate-700">{book.description}</p>
          )}

          <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="font-medium text-slate-400">Book ID</dt>
              <dd className="mt-1 font-mono text-slate-800">{book.id}</dd>
            </div>
            {book.isbn && (
              <div>
                <dt className="font-medium text-slate-400">ISBN</dt>
                <dd className="mt-1 font-mono text-slate-800">{book.isbn}</dd>
              </div>
            )}
            {book.publishedYear && (
              <div>
                <dt className="font-medium text-slate-400">Published Year</dt>
                <dd className="mt-1 text-slate-800">{book.publishedYear}</dd>
              </div>
            )}
          </dl>
        </article>
      )}
    </div>
  );
}
