import { useEffect, useState } from "react";

export default function SearchBar({ onSearch, delay = 350, placeholder = "Search by title or author..." }) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timerId = setTimeout(() => {
      onSearch(query.trim());
    }, delay);

    return () => clearTimeout(timerId);
  }, [query, delay, onSearch]);

  return (
    <div className="relative flex-1">
      <label htmlFor="catalog-search" className="sr-only">
        Search books by title or author
      </label>
      <input
        id="catalog-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 hover:text-slate-700"
        >
          Clear
        </button>
      )}
    </div>
  );
}
