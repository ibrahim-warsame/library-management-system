import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <main className="catalog-page">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">The Reading Room</span>
        </Link>
        <Link className="back-link" to="/">← Back to the shelves</Link>
      </header>

      <section style={{ padding: '70px 6.5% 88px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '20px' }}>
          <div>
            <p className="eyebrow">Your saved collection</p>
            <h1 style={{ margin: 0, color: 'var(--green)', font: '500 48px/1.1 var(--serif)' }}>
              Reading list
            </h1>
          </div>
          {readingList.length > 0 && (
            <button
              type="button"
              onClick={clearList}
              style={{ border: '1px solid var(--line)', background: 'transparent', color: 'var(--orange)', padding: '10px 14px', cursor: 'pointer' }}
            >
              Clear reading list
            </button>
          )}
        </div>

        {readingList.length === 0 ? (
          <div className="grid-message" role="status" style={{ marginTop: '40px' }}>
            <span className="empty-mark" aria-hidden="true">○</span>
            <h3>Your reading list is empty</h3>
            <p>Add books from the collection to build a list for later.</p>
            <Link className="text-link" to="/" style={{ marginTop: '16px' }}>Explore the shelves</Link>
          </div>
        ) : (
          <div className="book-grid" style={{ marginTop: '35px' }}>
            {readingList.map((book) => (
              <article className="book-card" key={book.id}>
                <Link className="book-card-link" to={`/books/${book.id}`}>
                  <div className="book-card-cover">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={`Cover of ${book.title}`} />
                    ) : (
                      <div className="cover-art cover-art-0">
                        <span className="cover-overline">The Reading Room</span>
                        <span className="cover-title">{book.title}</span>
                        <span className="cover-divider" />
                        <span className="cover-imprint">{book.author}</span>
                      </div>
                    )}
                  </div>
                  <div className="book-card-copy">
                    <span className="book-genre">{book.genre?.name ?? 'Collection'}</span>
                    <h3>{book.title}</h3>
                    <p>{book.author}</p>
                  </div>
                </Link>
                <button
                  type="button"
                  aria-label={`Remove ${book.title} from reading list`}
                  onClick={() => removeBook(book.id)}
                  style={{ marginTop: '12px', border: 0, background: 'transparent', color: 'var(--orange)', padding: '4px 0', cursor: 'pointer', fontSize: '11px' }}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default ReadingListPage;
