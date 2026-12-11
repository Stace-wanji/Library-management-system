import { useState } from 'react';
import BookReviews from './components/BookReviews.jsx';

export default function App() {
  const [token, setToken] = useState('');

  return (
    <main style={{ maxWidth: 760, margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
      <h1>Library Management System</h1>
      <p>Frontend is running. Enter a test JWT token below to preview authenticated review submission:</p>
      <input
        type="text"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        placeholder="Paste JWT Bearer token (optional)"
        style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
      />
      <BookReviews bookId={1} token={token} />
    </main>
  );
}
