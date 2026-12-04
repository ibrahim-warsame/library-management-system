import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function BookDetail() {
  const { id } = useParams();
  const { readingList, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowMessage, setBorrowMessage] = useState('');
  const [borrowFailed, setBorrowFailed] = useState(false);

  async function requestBorrow() {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    setBorrowFailed(false);
    if (!token) {
      setBorrowFailed(true);
      setBorrowMessage('Please log in to request this book.');
      return;
    }
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/borrow-requests`,
        { bookId: book.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setBorrowMessage('Request sent. A librarian will review it.');
    } catch (requestError) {
      setBorrowFailed(true);
      setBorrowMessage(requestError.response?.data?.message || 'We could not send your request. Please try again.');
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        setBook(response.data);
      } catch (requestError) {
        if (requestError.code !== 'ERR_CANCELED') {
          setError('We couldn’t find this book. It may have moved to another shelf.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="detail-page">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">The Reading Room</span>
        </Link>
        <Link className="back-link" to="/">← Back to the shelves</Link>
      </header>

      {loading ? (
        <div className="detail-message" role="status">Finding your book…</div>
      ) : error ? (
        <div className="detail-message detail-error" role="alert">
          <p>{error}</p>
          <Link className="text-link" to="/">Return to the collection</Link>
        </div>
      ) : book && (
        <article className="book-detail">
          <div className="detail-cover-wrap">
            <div className="detail-cover">
              <span className="detail-cover-edition">THE READING ROOM EDITION</span>
              {book.coverImage ? (
                <img src={book.coverImage} alt={`Cover of ${book.title}`} />
              ) : (
                <div className="detail-cover-title">{book.title}</div>
              )}
              <span className="detail-cover-rule" />
              <span className="detail-cover-author">{book.author}</span>
            </div>
            <span className="cover-shadow" aria-hidden="true" />
          </div>

          <div className="detail-copy">
            <p className="eyebrow">{book.genre?.name ?? 'From the collection'}</p>
            <h1>{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
            <p className="detail-description">
              {book.description || 'A good book needs no introduction. Find a quiet corner and begin.'}
            </p>

            <dl className="book-facts">
              <div><dt>Genre</dt><dd>{book.genre?.name ?? 'Unclassified'}</dd></div>
              <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
              <div><dt>Availability</dt><dd>{book.availableCopies} of {book.totalCopies} copies</dd></div>
            </dl>
            {readingList.some((item) => item.id === book.id) ? (
              <button type="button" className="detail-cta" onClick={() => removeBook(book.id)}>
                Remove from reading list
              </button>
            ) : (
              <button type="button" className="detail-cta" onClick={() => addBook(book)}>
                Add to reading list
              </button>
            )}
            <button type="button" className="detail-cta" onClick={requestBorrow}>
              Request to borrow
            </button>
            {borrowMessage && (
              <p role={borrowFailed ? 'alert' : 'status'} style={{ color: borrowFailed ? 'var(--orange)' : 'var(--green)', fontSize: '13px' }}>
                {borrowMessage}
              </p>
            )}
            <Link className="detail-cta" to="/">Explore more books <span aria-hidden="true">→</span></Link>
          </div>
        </article>
      )}

      <footer className="site-footer">
        <span>The Reading Room</span>
        <span>Keep a little room for wonder.</span>
      </footer>
    </main>
  );
}

export default BookDetail;
