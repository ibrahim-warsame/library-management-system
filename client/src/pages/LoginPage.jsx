import { useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { readingList, dispatch } = useReadingList();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/login`,
        { email, password },
      );
      const accessToken = response.data?.accessToken;
      if (!accessToken) {
        throw new Error('The login response did not include an access token.');
      }

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('token', accessToken);

      // Keep the guest list and merge it into account-specific browser storage.
      try {
        const accountKey = `readingList:${email.trim().toLowerCase()}`;
        const stored = localStorage.getItem(accountKey);
        const accountList = stored ? JSON.parse(stored) : [];
        const merged = Array.isArray(accountList) ? [...accountList] : [];

        readingList.forEach((book) => {
          if (!merged.some((item) => item.id === book.id)) {
            merged.push(book);
            dispatch({ type: 'ADD_BOOK', payload: book });
          }
        });

        localStorage.setItem(accountKey, JSON.stringify(merged));
      } catch {
        // Authentication should still succeed if browser storage is unavailable.
      }

      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        'Unable to log in. Please check your email and password.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="catalog-page">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">The Reading Room</span>
        </Link>
      </header>

      <section style={{ maxWidth: '420px', margin: '70px auto', padding: '32px', border: '1px solid var(--line)' }}>
        <p className="eyebrow">Welcome back</p>
        <h1 style={{ margin: '0 0 24px', color: 'var(--green)', font: '500 42px/1.1 var(--serif)' }}>Log in</h1>
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'grid', gap: '8px', marginBottom: '16px', color: 'var(--muted)', fontSize: '12px' }}>
            Email
            <input
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
            />
          </label>

          <label style={{ display: 'grid', gap: '8px', marginBottom: '20px', color: 'var(--muted)', fontSize: '12px' }}>
            Password
            <input
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
            />
          </label>

          {error && <p role="alert" style={{ color: 'var(--orange)', fontSize: '12px' }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '13px', border: 0, background: 'var(--green)', color: '#f7f5ef', cursor: 'pointer' }}
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        <p style={{ marginTop: '20px', color: 'var(--muted)', fontSize: '12px' }}>
          New here? <Link to="/register" style={{ color: 'var(--green)', fontWeight: 700 }}>Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
