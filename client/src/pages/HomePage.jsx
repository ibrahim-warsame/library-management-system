import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState('');
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/genres`, {
          signal: controller.signal,
        });
        const results = Array.isArray(response.data) ? response.data : response.data?.data;
        if (!Array.isArray(results)) {
          throw new Error('The genre response was not a list.');
        }
        setGenres(results);
        setGenresError('');
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') {
          setGenresError('Genres could not be loaded. Please try again later.');
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <main className="catalog-page">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">The Reading Room</span>
        </Link>
        <span className="header-note">A library for the curious</span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Your next chapter starts here</p>
          <h1 id="page-title">A world of<br /><em>stories</em> awaits.</h1>
          <p className="hero-description">
            Wander through our shelves, find a new perspective, and take a good story with you.
          </p>
          <a className="hero-link" href="#catalog">
            Explore the collection <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun-disc" />
          <div className="hero-book hero-book-back" />
          <div className="hero-book hero-book-front">
            <span className="hero-book-label">THE<br />ART OF<br />WANDERING</span>
            <span className="hero-book-rule" />
            <span className="hero-book-caption">A collection of beginnings</span>
          </div>
          <span className="hero-art-note">EST. FOR<br />THE LOVE<br />OF READING</span>
        </div>
        <div className="hero-index" aria-hidden="true">01 / THE COLLECTION</div>
      </section>

      <section className="catalog-section" id="catalog" aria-labelledby="catalog-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find something wonderful</p>
            <h2 id="catalog-title">On the shelves</h2>
          </div>
          <p className="section-aside">Thoughtful reads, ready to be discovered.</p>
        </div>

        <div className="catalog-tools">
          <SearchBar onSearch={handleSearch} />
          <label className="select-control">
            <span>Genre</span>
            <select
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
              aria-label="Filter by genre"
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
          </label>
          <label className="select-control sort-control">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort books by"
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
          </label>
        </div>
        {genresError && <p className="inline-notice" role="status">{genresError}</p>}

        <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
      </section>

      <footer className="site-footer">
        <span>The Reading Room</span>
        <span>Keep a little room for wonder.</span>
      </footer>
    </main>
  );
}

export default HomePage;
