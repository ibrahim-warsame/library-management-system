import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function Navbar() {
  const { readingList } = useReadingList();

  return (
    <nav aria-label="Main navigation" style={{ display: 'flex', justifyContent: 'flex-end', gap: '1.25rem', padding: '0.75rem 2rem' }}>
      <Link to="/">Books</Link>
      <Link to="/space-booking">Book a space</Link>
      <Link to="/login">Log in</Link>
      <Link to="/register">Register</Link>
      <span aria-label={`${readingList.length} books in reading list`}>Reading list ({readingList.length})</span>
    </nav>
  );
}

export default Navbar;
