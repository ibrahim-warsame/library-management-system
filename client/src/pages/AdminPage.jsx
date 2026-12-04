import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function AdminPage() {
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
  const authConfig = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : undefined;

  useEffect(() => {
    const controller = new AbortController();

    async function loadAdminData() {
      setLoading(true);
      setError('');
      try {
        const [requestsResponse, bookingsResponse] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/borrow-requests`, {
            ...authConfig,
            signal: controller.signal,
          }),
          axios.get(`${import.meta.env.VITE_API_URL}/bookings`, {
            ...authConfig,
            signal: controller.signal,
          }),
        ]);
        setBorrowRequests(Array.isArray(requestsResponse.data) ? requestsResponse.data : []);
        setBookings(Array.isArray(bookingsResponse.data) ? bookingsResponse.data : []);
      } catch (requestError) {
        if (requestError.code !== 'ERR_CANCELED') {
          setError(requestError.response?.data?.message || 'Unable to load admin data.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadAdminData();
    return () => controller.abort();
  }, []);

  async function updateBorrowRequest(id, status) {
    setError('');
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_URL}/borrow-requests/${id}`,
        { status },
        authConfig,
      );
      setBorrowRequests((current) =>
        current.map((request) => (request.id === id ? response.data : request)),
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update the borrow request.');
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

      <section style={{ padding: '70px 6.5% 88px' }}>
        <p className="eyebrow">Library operations</p>
        <h1 style={{ margin: '0 0 30px', color: 'var(--green)', font: '500 48px/1.1 var(--serif)' }}>
          Admin dashboard
        </h1>

        {error && <p role="alert" style={{ color: 'var(--orange)', fontSize: '12px' }}>{error}</p>}
        {loading ? (
          <p role="status" style={{ color: 'var(--muted)' }}>Loading library activity...</p>
        ) : (
          <>
            <section style={{ marginBottom: '42px' }}>
              <h2 style={{ color: 'var(--green)', font: '500 28px var(--serif)' }}>Borrow requests</h2>
              {borrowRequests.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '12px' }}>No borrow requests yet.</p>
              ) : (
                <div style={{ borderTop: '1px solid var(--line)' }}>
                  {borrowRequests.map((request) => (
                    <article
                      key={request.id}
                      style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--line)' }}
                    >
                      <div>
                        <strong style={{ color: 'var(--green)' }}>{request.book?.title || `Book #${request.bookId}`}</strong>
                        <p style={{ margin: '4px 0', color: 'var(--muted)', fontSize: '11px' }}>
                          {request.user?.email || 'Patron'} · {request.status}
                        </p>
                        {request.status === 'RETURNED' && (
                          <p style={{ margin: '4px 0', color: 'var(--orange)', fontSize: '11px' }}>
                            Fine: ${Number(request.fineAmount || 0).toFixed(2)}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {request.status === 'PENDING' && (
                          <>
                            <button type="button" onClick={() => updateBorrowRequest(request.id, 'APPROVED')} style={{ padding: '8px 10px', border: 0, background: 'var(--green)', color: '#fff', cursor: 'pointer' }}>Approve</button>
                            <button type="button" onClick={() => updateBorrowRequest(request.id, 'REJECTED')} style={{ padding: '8px 10px', border: '1px solid var(--line)', background: 'transparent', color: 'var(--orange)', cursor: 'pointer' }}>Reject</button>
                          </>
                        )}
                        {request.status === 'APPROVED' && (
                          <button type="button" onClick={() => updateBorrowRequest(request.id, 'RETURNED')} style={{ padding: '8px 10px', border: '1px solid var(--line)', background: 'transparent', color: 'var(--green)', cursor: 'pointer' }}>Mark returned</button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 style={{ color: 'var(--green)', font: '500 28px var(--serif)' }}>Space bookings</h2>
              {bookings.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '12px' }}>No space bookings yet.</p>
              ) : (
                <div style={{ borderTop: '1px solid var(--line)' }}>
                  {bookings.map((booking) => (
                    <article
                      key={booking.id}
                      style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--line)' }}
                    >
                      <div>
                        <strong style={{ color: 'var(--green)' }}>{booking.space?.name || `Space #${booking.spaceId}`}</strong>
                        <p style={{ margin: '4px 0', color: 'var(--muted)', fontSize: '11px' }}>
                          {booking.user?.email || 'Patron'} · {new Date(booking.startTime).toLocaleString()}–{new Date(booking.endTime).toLocaleTimeString()}
                        </p>
                      </div>
                      <span style={{ color: 'var(--muted)', fontSize: '11px' }}>{booking.status}</span>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}

export default AdminPage;
