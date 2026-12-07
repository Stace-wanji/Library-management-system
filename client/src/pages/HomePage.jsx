import { useCallback, useEffect, useState } from "react";
import SearchBar from "../components/SearchBar.jsx";
import BookGrid from "../components/BookGrid.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function HomePage() {
  const [genreId, setGenreId] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.data || data.genres || [];
        setGenres(list);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch genres:", err);
        }
      }
    }

    fetchGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Browse Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search by title or author, filter by genre, and open any book for full details.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <SearchBar onSearch={handleSearch} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div>
            <label htmlFor="genre-filter" className="sr-only">
              Filter by genre
            </label>
            <select
              id="genre-filter"
              value={genreId}
              onChange={(e) => setGenreId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:w-44"
            >
              <option value="">All Genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-select" className="sr-only">
              Sort books by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:w-40"
            >
              <option value="title">Sort: Title (A-Z)</option>
              <option value="author">Sort: Author (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </section>
  );
}
