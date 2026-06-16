import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import { laborAPI, bookingAPI, reviewAPI } from '../services/api';

const RAZORPAY_KEY = 'rzp_test_eakdm581rJzHzArEk9sE9wDr';

function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}
import { useAuth } from '../context/AuthContext';

function StarRating({ rating }) {
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= Math.round(rating || 0) ? '#F59E0B' : '#E5E7EB', fontSize: 18 }}>★</span>
      ))}
    </span>
  );
}

function InfoPill({ icon, label }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500,
      background: 'var(--saffron-pale)', color: 'var(--saffron-dark)',
      border: '1px solid rgba(247,148,29,0.2)',
    }}>
      <span>{icon}</span><span>{label}</span>
    </div>
  );
}

export default function LaborDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [labor, setLabor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('about');

  const [booking, setBooking] = useState({
    bookingType: 'daily',
    startDate: '', endDate: '',
    startHour: 9, endHour: 17,
    workAddress: '', workCity: '', workDescription: '',
  });

  useEffect(() => {
    Promise.all([laborAPI.getById(id), reviewAPI.getForLabor(id)])
      .then(([l, r]) => { setLabor(l.data.data); setReviews(r.data.data || []); })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [id]);

  const calcTotal = () => {
    if (!labor) return null;
    if (booking.bookingType === 'hourly') {
      const h = booking.endHour - booking.startHour;
      return h > 0 ? (labor.hourlyRateWithMargin * h).toFixed(2) : null;
    } else {
      if (!booking.startDate || !booking.endDate) return null;
      const d = Math.floor((new Date(booking.endDate) - new Date(booking.startDate)) / 86400000) + 1;
      return d > 0 ? (labor.dailyRateWithMargin * d).toFixed(2) : null;
    }
  };

  const handleBook = async () => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'hirer') { toast.error('Only hirers can book workers'); return; }
    if (!booking.workAddress || !booking.workCity) { toast.error('Enter work address and city'); return; }

    setSubmitting(true);
    try {
      const bRes = await bookingAPI.create({
        laborProfileId: id,
        bookingType: booking.bookingType,
        startDate: booking.startDate,
        endDate: booking.bookingType === 'daily' ? booking.endDate : booking.startDate,
        startHour: booking.bookingType === 'hourly' ? booking.startHour : undefined,
        endHour: booking.bookingType === 'hourly' ? booking.endHour : undefined,
        workAddress: booking.workAddress,
        workCity: booking.workCity,
        workDescription: booking.workDescription,
      });
      const createdBooking = bRes.data.data;
      toast.success('Booking created! Opening payment...');

      // Launch Razorpay
      const rzpOk = await loadRazorpay();
      if (rzpOk) {
        const options = {
          key: RAZORPAY_KEY,
          amount: Math.round(createdBooking.totalAmount * 100),
          currency: 'INR',
          name: 'KaamConnect',
          description: `Booking — ${labor.user?.fullName}`,
          handler: async () => {
            await bookingAPI.updateStatus(createdBooking._id, 'confirmed');
            toast.success('✅ Payment successful! Booking confirmed.');
            navigate('/dashboard');
          },
          prefill: { name: user?.fullName, email: user?.email },
          theme: { color: '#F7941D' },
          modal: { ondismiss: () => { toast('Payment skipped. Pay from dashboard.', {icon:'ℹ️'}); navigate('/dashboard'); } },
        };
        new window.Razorpay(options).open();
      } else {
        toast('Booking created. Pay from your dashboard.', {icon:'ℹ️'});
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  const total = calcTotal();

  if (loading) return (
    <div><Navbar /><div className="loader"><div className="loader-spinner" /><span style={{ color: 'var(--gray-warm)' }}>Loading profile...</span></div></div>
  );
  if (!labor) return <div><Navbar /><div className="loader">Worker not found</div></div>;

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 68 }}>
        {/* Cover banner */}
        <div style={{
          background: 'linear-gradient(135deg, var(--earth) 0%, var(--earth-3) 100%)',
          padding: '36px 48px 80px',
        }}>
          <div style={{ maxWidth: 1240, margin: '0 auto' }}>
            {/* Back + View Profile link */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ fontSize: 13 }}>
                ← Back to Search
              </button>
              <button
                onClick={() => navigate(`/worker/${id}`)}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: 13 }}
              >
                👤 View Full Profile
              </button>
            </div>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            <div style={{
              width: 88, height: 88, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, var(--saffron), var(--saffron-light))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36, color: 'white', fontFamily: 'var(--font-display)', fontWeight: 700,
              border: '4px solid rgba(255,255,255,0.2)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            }}>{labor.user?.fullName?.[0]?.toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: 32, fontWeight: 700, color: 'white', marginBottom: 4 }}>{labor.user?.fullName}</h1>
              <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, marginBottom: 12 }}>
                {labor.profession?.charAt(0).toUpperCase() + labor.profession?.slice(1)} · 📍 {labor.city}, {labor.state}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <InfoPill icon="⭐" label={`${labor.rating?.toFixed(1) || '0.0'} (${labor.totalReviews} reviews)`} />
                <InfoPill icon="🏅" label={`${labor.experienceYears || 0} years exp`} />
                <InfoPill icon="✅" label="Verified" />
                <div style={{
                  padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
                  background: labor.isAvailable ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                  color: labor.isAvailable ? '#34D399' : '#F87171',
                  border: `1px solid ${labor.isAvailable ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}`,
                }}>
                  {labor.isAvailable ? '● Available Now' : '○ Currently Busy'}
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1240, margin: '-48px auto 0', padding: '0 48px 48px', display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
          {/* Left column */}
          <div>
            {/* Tabs */}
            <div className="tabs">
              {['about', 'reviews'].map(t => (
                <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                  {t === 'about' ? '📋 About' : `⭐ Reviews (${reviews.length})`}
                </button>
              ))}
            </div>

            {activeTab === 'about' && (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                {/* Rate cards */}
                <div className="grid-2" style={{ gap: 16, marginBottom: 24 }}>
                  {[
                    { label: 'Hourly Rate', base: labor.hourlyRate, shown: labor.hourlyRateWithMargin, unit: '/hr' },
                    { label: 'Daily Rate', base: labor.dailyRate, shown: labor.dailyRateWithMargin, unit: '/day' },
                  ].map(r => (
                    <div key={r.label} style={{
                      background: 'linear-gradient(135deg, var(--saffron) 0%, var(--saffron-dark) 100%)',
                      borderRadius: 'var(--r-md)', padding: '22px 24px', color: 'white',
                    }}>
                      <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8, fontWeight: 600 }}>{r.label}</div>
                      <div style={{ fontSize: 36, fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 4 }}>
                        ₹{r.shown}
                        <span style={{ fontSize: 14, opacity: 0.8, fontWeight: 400 }}>{r.unit}</span>
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.65 }}>
                        Includes 15% platform fee · Worker earns ₹{r.base}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Details card */}
                <div className="card" style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Professional Details</h3>
                  <div className="grid-2" style={{ gap: 20 }}>
                    {[
                      ['💼 Profession', labor.profession?.charAt(0).toUpperCase() + labor.profession?.slice(1)],
                      ['📍 Location', `${labor.city}, ${labor.state} - ${labor.pincode}`],
                      ['🎓 Qualifications', labor.qualifications || 'Not specified'],
                      ['⏳ Experience', `${labor.experienceYears || 0} years`],
                      ['📞 Phone', labor.user?.phone],
                      ['📋 Total Bookings', labor.totalBookings || 0],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <div style={{ fontSize: 12, color: 'var(--gray-warm)', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.04 }}>{label}</div>
                        <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--earth)' }}>{value || '—'}</div>
                      </div>
                    ))}
                  </div>

                  {labor.bio && (
                    <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 12, color: 'var(--gray-warm)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase' }}>About</div>
                      <p style={{ fontSize: 15, color: 'var(--earth)', lineHeight: 1.7 }}>{labor.bio}</p>
                    </div>
                  )}

                  {labor.skills?.length > 0 && (
                    <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 12, color: 'var(--gray-warm)', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase' }}>Skills</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {labor.skills.map(s => (
                          <span key={s} style={{
                            padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500,
                            background: 'var(--saffron-pale)', color: 'var(--saffron-dark)',
                            border: '1px solid rgba(247,148,29,0.2)',
                          }}>{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                {reviews.length === 0 ? (
                  <div className="empty-state">
                    <div className="icon">⭐</div>
                    <h3>No reviews yet</h3>
                    <p>Be the first to review this worker</p>
                  </div>
                ) : reviews.map(r => (
                  <div key={r._id} className="card" style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--saffron), var(--saffron-light))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 700, fontSize: 14,
                        }}>{r.hirer?.fullName?.[0]}</div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{r.hirer?.fullName}</div>
                          <div style={{ fontSize: 12, color: 'var(--gray-light)' }}>{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                        </div>
                      </div>
                      <StarRating rating={r.rating} />
                    </div>
                    {r.comment && <p style={{ fontSize: 14, color: 'var(--gray-warm)', lineHeight: 1.65 }}>{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Booking form */}
          <div style={{ position: 'sticky', top: 88 }}>
            <div className="card" style={{ border: '2px solid var(--saffron-light)' }}>
              <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 20 }}>Book {labor.user?.fullName?.split(' ')[0]}</h3>

              {/* Type toggle */}
              <div className="form-group">
                <label>Booking Type</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[{ val: 'hourly', label: '⏰ Hourly' }, { val: 'daily', label: '📅 Daily' }].map(t => (
                    <button key={t.val} type="button"
                      onClick={() => setBooking(b => ({ ...b, bookingType: t.val }))}
                      style={{
                        padding: '12px', border: `2px solid ${booking.bookingType === t.val ? 'var(--saffron)' : 'var(--border)'}`,
                        borderRadius: 'var(--r-sm)', cursor: 'pointer', fontWeight: 700, fontSize: 14,
                        background: booking.bookingType === t.val ? 'var(--saffron-pale)' : 'white',
                        color: booking.bookingType === t.val ? 'var(--saffron-dark)' : 'var(--gray-warm)',
                        transition: 'all 0.2s', fontFamily: 'var(--font-body)',
                      }}>{t.label}</button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Start Date</label>
                <input type="date" value={booking.startDate} min={new Date().toISOString().split('T')[0]}
                  onChange={e => setBooking(b => ({ ...b, startDate: e.target.value }))} />
              </div>

              {booking.bookingType === 'daily' ? (
                <div className="form-group">
                  <label>End Date</label>
                  <input type="date" value={booking.endDate} min={booking.startDate}
                    onChange={e => setBooking(b => ({ ...b, endDate: e.target.value }))} />
                </div>
              ) : (
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Start Hour</label>
                    <select value={booking.startHour} onChange={e => setBooking(b => ({ ...b, startHour: parseInt(e.target.value) }))}>
                      {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2,'0')}:00</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>End Hour</label>
                    <select value={booking.endHour} onChange={e => setBooking(b => ({ ...b, endHour: parseInt(e.target.value) }))}>
                      {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2,'0')}:00</option>)}
                    </select>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Work Address</label>
                <input type="text" placeholder="House/Flat No, Street, Area" value={booking.workAddress}
                  onChange={e => setBooking(b => ({ ...b, workAddress: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>City</label>
                <input type="text" placeholder="Pune" value={booking.workCity}
                  onChange={e => setBooking(b => ({ ...b, workCity: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Work Description</label>
                <textarea rows={3} placeholder="Describe what needs to be done..."
                  value={booking.workDescription} onChange={e => setBooking(b => ({ ...b, workDescription: e.target.value }))}
                  style={{ resize: 'vertical' }} />
              </div>

              {/* Total amount box */}
              {total && (
                <div style={{
                  background: 'linear-gradient(135deg, var(--saffron) 0%, var(--saffron-dark) 100%)',
                  borderRadius: 'var(--r-sm)', padding: '16px 20px', marginBottom: 16, color: 'white',
                }}>
                  <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4, fontWeight: 600 }}>ESTIMATED TOTAL</div>
                  <div style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-display)' }}>₹{total}</div>
                  <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>Includes 15% platform fee</div>
                </div>
              )}

              <button className="btn btn-primary" disabled={submitting}
                onClick={handleBook}
                style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16 }}>
                {submitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                    Creating booking...
                  </span>
                ) : '📋 Confirm Booking'}
              </button>

              {!user && (
                <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--gray-warm)', marginTop: 12 }}>
                  Please <a href="/login" style={{ color: 'var(--saffron)', fontWeight: 700 }}>login as hirer</a> to book
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <ChatBot />
    </div>
  );
}
