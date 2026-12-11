import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookReviews({ bookId, token }) {
  const [data, setData] = useState({ averageRating: 0, totalReviews: 0, reviews: [] });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API_URL}/books/${bookId}/reviews`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load reviews', err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [bookId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/books/${bookId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: Number(rating), comment }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Could not submit review');
      }

      setComment('');
      setRating(5);
      await fetchReviews();
    } catch (err) {
      setError(Array.isArray(err.message) ? err.message[0] : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-8 border-t pt-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900">Reader Reviews</h2>
        <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
          <span className="text-amber-500 text-lg">★</span>
          <span className="font-semibold text-slate-800">{data.averageRating || 'No ratings'}</span>
          <span className="text-sm text-slate-500">({data.totalReviews} reviews)</span>
        </div>
      </div>

      {token ? (
        <form onSubmit={handleSubmit} className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Write a Review</h3>
          {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

          <div className="flex items-center gap-2 mb-3">
            <label className="text-sm text-slate-600">Rating:</label>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="border rounded-lg px-2.5 py-1 text-sm bg-white"
            >
              {[5, 4, 3, 2, 1].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Star' : 'Stars'}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            required
            minLength={5}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts on this book..."
            className="w-full border rounded-lg p-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="submit"
            disabled={submitting}
            className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Posting...' : 'Post Review'}
          </button>
        </form>
      ) : (
        <p className="text-sm text-slate-500 mb-6">Log in as a patron to leave a review.</p>
      )}

      <div className="space-y-4">
        {data.reviews.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No reviews yet. Be the first to review this book!</p>
        ) : (
          data.reviews.map((rev) => (
            <div key={rev.id} className="p-4 border rounded-xl bg-white shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm text-slate-800">{rev.user?.name || 'Patron'}</span>
                <span className="text-amber-500 text-sm">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
              </div>
              <p className="text-sm text-slate-600">{rev.comment}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
