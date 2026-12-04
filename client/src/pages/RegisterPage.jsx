import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/register`,
        { email, password },
      );
      navigate('/login', { replace: true });
    } catch (requestError) {
      const message = requestError.response?.data?.message;
      setError(Array.isArray(message) ? message.join(', ') : message || 'Unable to create your account.');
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
        <p className="eyebrow">Join the reading room</p>
        <h1 style={{ margin: '0 0 24px', color: 'var(--green)', font: '500 42px/1.1 var(--serif)' }}>Register</h1>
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
              minLength={8}
              autoComplete="new-password"
              style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
            />
          </label>

          {error && <p role="alert" style={{ color: 'var(--orange)', fontSize: '12px' }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '13px', border: 0, background: 'var(--green)', color: '#f7f5ef', cursor: 'pointer' }}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p style={{ marginTop: '20px', color: 'var(--muted)', fontSize: '12px' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--green)', fontWeight: 700 }}>Log in</Link>
        </p>
      </section>
    </main>
  );
}

export default RegisterPage;
