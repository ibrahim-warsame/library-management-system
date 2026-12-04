import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard.jsx';

function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/books`, {
          params: {
            // The API paginates (10 per page by default); ask for the whole catalog.
            limit: 100,
            ...(genreId && { genreId }),
            ...(search && { search }),
          },
          signal: controller.signal,
        });
        const results = Array.isArray(response.data) ? response.data : response.data?.data;
        if (!Array.isArray(results)) {
          throw new Error('The book response was not a list.');
        }
        setBooks(results);
      } catch (requestError) {
        if (requestError.code !== 'ERR_CANCELED') {
          setError('The shelves couldn’t be reached. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(
    () => [...books].sort((a, b) => (a[sortBy] ?? '').localeCompare(b[sortBy] ?? '')),
    [books, sortBy],
  );

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books" aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="book-skeleton" key={index}>
            <div className="skeleton-cover" />
            <div className="skeleton-line skeleton-short" />
            <div className="skeleton-line" />
            <div className="skeleton-line skeleton-medium" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="grid-message grid-error" role="alert">{error}</p>;
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="grid-message">
        <span className="empty-mark" aria-hidden="true">∅</span>
        <h3>No books on this shelf just yet.</h3>
        <p>Try another search or choose a different genre.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => <BookCard key={book.id} book={book} />)}
    </div>
  );
}

export default BookGrid;
