import { Link } from 'react-router-dom';

function BookCard({ book }) {
  return (
    <article className="book-card">
      <Link className="book-card-link" to={`/books/${book.id}`} aria-label={`View ${book.title} by ${book.author}`}>
        <div className="book-card-cover">
          {book.coverImage ? (
            <img src={book.coverImage} alt="" loading="lazy" />
          ) : (
            <div className={`cover-art cover-art-${book.id % 5}`}>
              <span className="cover-overline">{book.genre?.name ?? 'The Reading Room'}</span>
              <span className="cover-title">{book.title}</span>
              <span className="cover-divider" />
              <span className="cover-imprint">A BOOK TO KEEP</span>
            </div>
          )}
          <span className="cover-number" aria-hidden="true">{String(book.id).padStart(2, '0')}</span>
        </div>
        <div className="book-card-copy">
          <span className="book-genre">{book.genre?.name ?? 'Unclassified'}</span>
          <h3>{book.title}</h3>
          <p>{book.author}</p>
          <span className="card-arrow" aria-hidden="true">↗</span>
        </div>
      </Link>
    </article>
  );
}

export default BookCard;
