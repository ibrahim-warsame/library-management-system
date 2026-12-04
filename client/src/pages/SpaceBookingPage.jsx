import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function SpaceBookingPage() {
  const [space, setSpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [spaces, setSpaces] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingSpaces, setLoadingSpaces] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpaces() {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/spaces`, {
          signal: controller.signal,
        });
        setSpaces(Array.isArray(response.data) ? response.data : []);
      } catch (requestError) {
        if (requestError.code !== 'ERR_CANCELED') {
          setError('Unable to load bookable spaces.');
        }
      } finally {
        if (!controller.signal.aborted) setLoadingSpaces(false);
      }
    }

    loadSpaces();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be after the start time.');
      return;
    }

    try {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      await axios.post(
        `${import.meta.env.VITE_API_URL}/bookings`,
        {
          spaceId: Number(space),
          date: new Date(`${date}T00:00:00`).toISOString(),
          startTime: new Date(`${date}T${startTime}:00`).toISOString(),
          endTime: new Date(`${date}T${endTime}:00`).toISOString(),
        },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
      );
      setSuccess('Your space has been booked.');
      setSpace('');
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (requestError) {
      if (requestError.response?.status === 404) {
        // The bookings endpoint is added with the backend booking work, so be honest until then.
        setError('Space booking is not available on the server yet.');
      } else {
        setError(requestError.response?.data?.message || 'Unable to submit your booking.');
      }
    }
  }

  return (
    <main className="catalog-page">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">The Reading Room</span>
        </Link>
        <Link className="back-link" to="/">← Back to the shelves</Link>
      </header>

      <section style={{ maxWidth: '560px', margin: '70px auto' }}>
        <p className="eyebrow">Reserve a quiet corner</p>
        <h1 style={{ margin: '0 0 28px', color: 'var(--green)', font: '500 48px/1.1 var(--serif)' }}>Book a space</h1>

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'grid', gap: '8px', marginBottom: '16px', color: 'var(--muted)', fontSize: '12px' }}>
            Space
            <select
              name="space"
              value={space}
              onChange={(event) => setSpace(event.target.value)}
              required
              style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
            >
              <option value="">
                {loadingSpaces ? 'Loading spaces...' : 'Select a space'}
              </option>
              {spaces.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}{item.capacity ? ` (capacity ${item.capacity})` : ''}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: '8px', marginBottom: '16px', color: 'var(--muted)', fontSize: '12px' }}>
            Date
            <input
              type="date"
              name="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <label style={{ display: 'grid', gap: '8px', color: 'var(--muted)', fontSize: '12px' }}>
              Start time
              <input
                type="time"
                name="startTime"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
                style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
              />
            </label>

            <label style={{ display: 'grid', gap: '8px', color: 'var(--muted)', fontSize: '12px' }}>
              End time
              <input
                type="time"
                name="endTime"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                required
                style={{ padding: '12px', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink)' }}
              />
            </label>
          </div>

          {error && <p role="alert" style={{ color: 'var(--orange)', fontSize: '12px' }}>{error}</p>}
          {success && <p role="status" style={{ color: 'var(--green)', fontSize: '12px' }}>{success}</p>}

          <button
            type="submit"
            style={{ width: '100%', padding: '13px', border: 0, background: 'var(--green)', color: '#f7f5ef', cursor: 'pointer' }}
          >
            Submit booking
          </button>
        </form>
      </section>
    </main>
  );
}

export default SpaceBookingPage;
