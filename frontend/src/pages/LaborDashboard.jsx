import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import { laborAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_ACTIONS = {
  pending:     [{ label: '✅ Accept', next: 'confirmed', cls: 'btn-success' }, { label: '❌ Decline', next: 'cancelled', cls: 'btn-danger' }],
  confirmed:   [{ label: '🔨 Start Work', next: 'in_progress', cls: 'btn-primary' }],
  in_progress: [{ label: '✅ Mark Completed', next: 'completed', cls: 'btn-success' }],
};

function BookingCard({ b, onUpdate }) {
  const actions = STATUS_ACTIONS[b.status] || [];
  return (
    <div className="booking-card" style={{ animation: 'fadeInUp 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h4 style={{ fontSize: 16, fontWeight: 700 }}>{b.hirer?.fullName}</h4>
          <div style={{ fontSize: 13, color: 'var(--gray-warm)', marginTop: 2 }}>
            📍 {b.workAddress}, {b.workCity}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>
            ₹{b.laborRate?.toFixed(0)}
          </div>
          <span className={`badge badge-${b.status}`} style={{ display: 'block', marginTop: 4 }}>
            {b.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--gray-warm)', marginBottom: 10 }}>
        <span>📅 {new Date(b.startDate).toLocaleDateString('en-IN')}</span>
        <span>⏱ {b.bookingType === 'hourly' ? `${b.startHour}:00 – ${b.endHour}:00 (${b.totalHours}h)` : `${b.totalDays} day(s)`}</span>
        <span>📞 {b.hirer?.phone}</span>
      </div>
      {b.workDescription && <p style={{ fontSize: 13, color: 'var(--gray-warm)', marginBottom: 12, background: 'var(--bg)', borderRadius: 8, padding: '8px 12px' }}>{b.workDescription}</p>}
      {actions.length > 0 && (
        <div style={{ display: 'flex', gap: 8 }}>
          {actions.map(a => (
            <button key={a.label} className={`btn btn-sm ${a.cls}`} onClick={() => onUpdate(b._id, a.next)}>{a.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LaborDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, bRes] = await Promise.all([laborAPI.getMyProfile(), bookingAPI.assignedBookings()]);
        setProfile(pRes.data.data);
        setBookings(bRes.data.data || []);
      } catch (err) {
        if (err.response?.status !== 404) toast.error('Failed to load dashboard');
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const res = await bookingAPI.updateStatus(id, status);
      setBookings(bs => bs.map(b => b._id === id ? { ...b, status: res.data.data.status } : b));
      toast.success('Booking updated!');
    } catch { toast.error('Update failed'); }
  };

  const toggleAvail = async () => {
    setToggling(true);
    try {
      const res = await laborAPI.toggleAvail();
      setProfile(p => ({ ...p, isAvailable: res.data.data.isAvailable }));
      toast.success(res.data.message);
    } catch { toast.error('Failed'); }
    finally { setToggling(false); }
  };

  if (loading) return <div><Navbar /><div className="loader"><div className="loader-spinner" /><span>Loading...</span></div></div>;

  const stats = {
    pending: bookings.filter(b => b.status === 'pending').length,
    active: bookings.filter(b => ['confirmed','in_progress'].includes(b.status)).length,
    completed: bookings.filter(b => b.status === 'completed').length,
    earned: bookings.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + (b.laborRate || 0), 0),
  };

  return (
    <div>
      <Navbar />
      <div className="page">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 700 }}>My Dashboard</h1>
            <p style={{ color: 'var(--gray-warm)', marginTop: 4 }}>
              Namaste, {user?.fullName?.split(' ')[0]}! 🙏
            </p>
          </div>
          {profile && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{
                padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700,
                background: profile.isAvailable ? '#D1FAE5' : '#FEE2E2',
                color: profile.isAvailable ? '#065F46' : '#991B1B',
              }}>
                {profile.isAvailable ? '● Available' : '○ Busy'}
              </span>
              <button className="btn btn-outline btn-sm" onClick={toggleAvail} disabled={toggling}>
                {toggling ? '...' : 'Toggle'}
              </button>
            </div>
          )}
        </div>

        {/* No profile */}
        {!profile && (
          <div className="card" style={{ textAlign: 'center', padding: 64 }}>
            <div style={{ fontSize: 64, marginBottom: 20, animation: 'float 3s ease-in-out infinite' }}>👷</div>
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 10 }}>Complete Your Profile</h2>
            <p style={{ color: 'var(--gray-warm)', marginBottom: 28, fontSize: 15 }}>
              Set up your profile to start getting hired. Admin verifies within 24 hours.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/labor/setup')}>Setup Profile →</button>
          </div>
        )}

        {profile && (
          <>
            {/* Banners */}
            {profile.approvalStatus === 'pending' && (
              <div style={{
                background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 'var(--r-sm)',
                padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'center',
              }}>
                <span style={{ fontSize: 24 }}>⏳</span>
                <div>
                  <div style={{ fontWeight: 700, color: '#92400E' }}>Profile Under Review</div>
                  <div style={{ fontSize: 13, color: '#92400E', opacity: 0.8 }}>Our team is verifying your documents. You'll be live within 24 hours.</div>
                </div>
              </div>
            )}
            {profile.approvalStatus === 'rejected' && (
              <div style={{ background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: 'var(--r-sm)', padding: '16px 20px', marginBottom: 24 }}>
                <div style={{ fontWeight: 700, color: '#991B1B', marginBottom: 4 }}>❌ Profile Rejected</div>
                <div style={{ fontSize: 13, color: '#991B1B' }}>{profile.adminRemarks || 'Please update your documents and resubmit.'}</div>
                <button className="btn btn-sm btn-outline" style={{ marginTop: 10 }} onClick={() => navigate('/labor/setup')}>Update & Resubmit</button>
              </div>
            )}

            {/* Stats */}
            <div className="grid-4" style={{ marginBottom: 28 }}>
              {[
                { icon: '⏰', label: 'Pending', value: stats.pending, color: 'var(--warning)' },
                { icon: '🔨', label: 'Active', value: stats.active, color: 'var(--saffron)' },
                { icon: '✅', label: 'Completed', value: stats.completed, color: 'var(--success)' },
                { icon: '💰', label: 'Earned', value: `₹${stats.earned.toFixed(0)}`, color: 'var(--earth)' },
              ].map(s => (
                <div key={s.label} className="stat-card" style={{ animation: 'fadeInUp 0.4s ease' }}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="tabs">
              {[['overview','📋 Overview'],['bookings','📅 All Bookings'],['profile','👤 My Profile']].map(([k,l]) => (
                <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>
              ))}
            </div>

            {tab === 'overview' && (
              <div>
                <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Recent Bookings</h3>
                {bookings.slice(0, 5).length === 0 ? (
                  <div className="empty-state"><div className="icon">📋</div><h3>No bookings yet</h3><p>Once approved, hirers can book you</p></div>
                ) : bookings.slice(0, 5).map(b => <BookingCard key={b._id} b={b} onUpdate={updateStatus} />)}
              </div>
            )}

            {tab === 'bookings' && (
              <div>
                {['pending','confirmed','in_progress','completed','cancelled'].map(status => {
                  const filtered = bookings.filter(b => b.status === status);
                  if (!filtered.length) return null;
                  return (
                    <div key={status} style={{ marginBottom: 32 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--gray-warm)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.06 }}>
                        {status.replace('_',' ')} ({filtered.length})
                      </h4>
                      {filtered.map(b => <BookingCard key={b._id} b={b} onUpdate={updateStatus} />)}
                    </div>
                  );
                })}
                {bookings.length === 0 && <div className="empty-state"><div className="icon">📋</div><h3>No bookings yet</h3></div>}
              </div>
            )}

            {tab === 'profile' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                  <h3 style={{ fontSize: 20, fontWeight: 700 }}>My Profile</h3>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate('/labor/setup')}>✏️ Edit Profile</button>
                </div>
                <div className="grid-2" style={{ gap: 20 }}>
                  {[
                    ['Profession', profile.profession?.charAt(0).toUpperCase() + profile.profession?.slice(1)],
                    ['City', `${profile.city}, ${profile.state}`],
                    ['Experience', `${profile.experienceYears || 0} years`],
                    ['Qualifications', profile.qualifications || '—'],
                    ['Hourly Rate', `₹${profile.hourlyRate} → Hirer pays ₹${profile.hourlyRateWithMargin}`],
                    ['Daily Rate', `₹${profile.dailyRate} → Hirer pays ₹${profile.dailyRateWithMargin}`],
                    ['Rating', `⭐ ${profile.rating?.toFixed(1)} (${profile.totalReviews} reviews)`],
                    ['Status', <span className={`badge badge-${profile.approvalStatus}`}>{profile.approvalStatus?.toUpperCase()}</span>],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, color: 'var(--gray-warm)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.05 }}>{label}</div>
                      <div style={{ fontSize: 15, fontWeight: 500 }}>{value}</div>
                    </div>
                  ))}
                </div>
                {profile.skills?.length > 0 && (
                  <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, color: 'var(--gray-warm)', fontWeight: 700, marginBottom: 10, textTransform: 'uppercase' }}>Skills</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {profile.skills.map(s => (
                        <span key={s} style={{ padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, background: 'var(--saffron-pale)', color: 'var(--saffron-dark)', border: '1px solid rgba(247,148,29,0.2)' }}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <ChatBot />
    </div>
  );
}
