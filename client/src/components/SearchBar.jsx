import { useEffect, useState } from 'react';

function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => onSearch(value.trim()), 400);
    return () => clearTimeout(timeout);
  }, [value, onSearch]);

  return (
    <label className="search-control">
      <span className="search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.2 4.2" />
        </svg>
      </span>
      <span className="visually-hidden">Search by title or author</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search title or author"
      />
      <kbd>⌕</kbd>
    </label>
  );
}

export default SearchBar;
