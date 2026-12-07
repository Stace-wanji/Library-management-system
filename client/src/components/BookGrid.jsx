import { useEffect, useMemo, useState } from "react";
import BookCard from "./BookCard.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function BookCardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="h-5 w-24 rounded-full bg-slate-200" />
        <div className="h-5 w-20 rounded-full bg-slate-200" />
      </div>
      <div className="h-5 w-3/4 rounded bg-slate-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-slate-200" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-5/6 rounded bg-slate-200" />
      </div>
      <div className="mt-6 h-3 w-20 rounded bg-slate-200" />
    </div>
  );
}

export default function BookGrid({ genreId, search, sortBy = "title" }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (genreId) params.set("genreId", genreId);
        if (search) params.set("search", search);

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ""}`;

        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Failed to load books (HTTP ${response.status})`);
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.data || data.books || [];
        setBooks(list);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Unable to fetch books from the catalog.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search, retryTick]);

  const sortedBooks = useMemo(() => {
    return [...books].sort((a, b) => {
      const valA = (a[sortBy] || "").toString().toLowerCase();
      const valB = (b[sortBy] || "").toString().toLowerCase();
      return valA.localeCompare(valB);
    });
  }, [books, sortBy]);

  if (loading) {
    return (
      <div
        aria-label="Loading books"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, idx) => (
          <BookCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="font-medium text-rose-800">Could not load catalog</p>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => setRetryTick((prev) => prev + 1)}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-base font-medium text-slate-800">No matching books found</p>
        <p className="mt-1 text-sm text-slate-500">
          Try clearing your search query or selecting a different genre.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
