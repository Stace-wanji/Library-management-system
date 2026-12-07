import { Link } from "react-router-dom";

export default function BookCard({ book }) {
  const genreName = book.genre?.name || book.genreName || "Uncategorized";
  const isAvailable =
    typeof book.availableCopies === "number"
      ? book.availableCopies > 0
      : book.available !== false;

  return (
    <Link
      to={`/books/${book.id}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            {genreName}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isAvailable
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isAvailable ? "Available" : "Checked Out"}
          </span>
        </div>

        <h2 className="text-lg font-semibold text-slate-900 transition group-hover:text-indigo-600">
          {book.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">by {book.author}</p>

        {book.description && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-500">
            {book.description}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-indigo-600">
        <span>View details</span>
        <span aria-hidden="true">-&gt;</span>
      </div>
    </Link>
  );
}
