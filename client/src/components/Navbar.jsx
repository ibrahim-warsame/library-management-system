import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function Navbar() {
  const { readingList } = useReadingList();
  let isLibrarian = false;

  try {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      isLibrarian = payload.role === 'LIBRARIAN';
    }
  } catch {
    isLibrarian = false;
  }

  return (
    <nav aria-label="Main navigation" style={{ display: 'flex', justifyContent: 'flex-end', gap: '1.25rem', padding: '0.75rem 2rem' }}>
      <Link to="/">Books</Link>
      <Link to="/space-booking">Book a space</Link>
      <Link to="/reading-list" aria-label={`${readingList.length} books in reading list`}>
        Reading list ({readingList.length})
      </Link>
      {isLibrarian && <Link to="/admin">Admin</Link>}
      <Link to="/login">Log in</Link>
      <Link to="/register">Register</Link>
    </nav>
  );
}

export default Navbar;
