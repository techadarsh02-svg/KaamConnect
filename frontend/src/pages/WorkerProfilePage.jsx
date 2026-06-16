import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import { laborAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function StarRow({ rating, size = 16 }) {
  const full = Math.round(rating || 0);
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= full ? '#F59E0B' : '#D1D5DB', fontSize: size }}>★</span>
      ))}
    </span>
  );
}

const PROFESSION_ICONS = {
  plumber: '🔧', electrician: '⚡', mason: '🧱', carpenter: '🪚',
  cleaner: '🧹', housekeeper: '🏠', painter: '🎨', welder: '🔥',
  driver: '🚗', helper: '🤝', other: '👷',
};

const PROF_COLORS = {
  plumber: '#3B82F6', electrician: '#F59E0B', mason: '#EF4444',
  carpenter: '#8B5CF6', cleaner: '#10B981', housekeeper: '#06B6D4',
  painter: '#EC4899', welder: '#F97316', driver: '#6366F1', helper: '#14B8A6',
};

export default function WorkerProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [labor, setLabor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    Promise.all([laborAPI.getById(id), reviewAPI.getForLabor(id)])
      .then(([l, r]) => {
        setLabor(l.data.data);
        setReviews(r.data.data || []);
      })
      .catch(() => toast.error('Failed to load worker profile'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div>
      <Navbar />
      <div className="loader">
        <div className="loader-spinner" />
        <span style={{ color: 'var(--gray-warm)' }}>Loading profile...</span>
      </div>
    </div>
  );

  if (!labor) return (
    <div>
      <Navbar />
      <div className="loader">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>😕</div>
          <h2>Worker Not Found</h2>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/search')}>
            Back to Search
          </button>
        </div>
      </div>
    </div>
  );

  const profColor = PROF_COLORS[labor.profession] || 'var(--saffron)';
  const profIcon = PROFESSION_ICONS[labor.profession] || '👷';
  const margin = 0.15;

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 68 }}>

        {/* ── PROFILE HERO ── */}
        <div style={{
          background: `linear-gradient(160deg, var(--earth) 0%, var(--earth-3) 100%)`,
          padding: '48px 48px 100px',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Decorative circle */}
          <div style={{
            position: 'absolute', right: -80, top: -80,
            width: 320, height: 320, borderRadius: '50%',
            background: `${profColor}15`,
            border: `1px solid ${profColor}25`,
          }} />

          <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {/* Back button */}
            <button
              onClick={() => navigate(-1)}
              className="btn btn-ghost btn-sm"
              style={{ marginBottom: 28, fontSize: 13 }}
            >
              ← Back
            </button>

            <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              {/* Avatar */}
              <div style={{
                width: 100, height: 100, borderRadius: '50%', flexShrink: 0,
                background: `linear-gradient(135deg, ${profColor}, ${profColor}99)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 42, color: 'white', fontFamily: 'var(--font-display)', fontWeight: 700,
                border: '4px solid rgba(255,255,255,0.15)',
                boxShadow: `0 8px 32px ${profColor}40`,
              }}>
                {labor.user?.fullName?.[0]?.toUpperCase()}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: 36, fontWeight: 800, color: 'white', margin: 0, fontFamily: 'var(--font-display)' }}>
                    {labor.user?.fullName}
                  </h1>
                  {labor.approvalStatus === 'approved' && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      background: 'rgba(52,199,89,0.2)', color: '#34C759',
                      border: '1px solid rgba(52,199,89,0.35)',
                      borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 700,
                    }}>
                      ✅ Verified
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                  <span style={{
                    padding: '5px 14px', borderRadius: 20, fontSize: 14, fontWeight: 700,
                    background: `${profColor}20`, color: 'white',
                    border: `1px solid ${profColor}40`,
                  }}>
                    {profIcon} {labor.profession?.charAt(0).toUpperCase() + labor.profession?.slice(1)}
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
                    📍 {labor.city}, {labor.state}
                  </span>
                  <span style={{
                    padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: labor.isAvailable ? 'rgba(52,199,89,0.15)' : 'rgba(239,68,68,0.15)',
                    color: labor.isAvailable ? '#34C759' : '#F87171',
                    border: `1px solid ${labor.isAvailable ? 'rgba(52,199,89,0.3)' : 'rgba(239,68,68,0.3)'}`,
                  }}>
                    {labor.isAvailable ? '● Available Now' : '○ Currently Busy'}
                  </span>
                </div>

                {/* Stats row */}
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <StarRow rating={labor.rating} size={18} />
                      <span style={{ fontSize: 18, fontWeight: 800, color: '#F59E0B', fontFamily: 'var(--font-display)' }}>
                        {labor.rating?.toFixed(1) || '0.0'}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
                      {labor.totalReviews || 0} reviews
                    </div>
                  </div>
                  <div style={{ width: 1, background: 'rgba(255,255,255,0.1)' }} />
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'white', fontFamily: 'var(--font-display)' }}>
                      {labor.experienceYears || 0}
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Years exp.</div>
                  </div>
                  <div style={{ width: 1, background: 'rgba(255,255,255,0.1)' }} />
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'white', fontFamily: 'var(--font-display)' }}>
                      {labor.totalBookings || 0}
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Jobs done</div>
                  </div>
                </div>
              </div>

              {/* Rate card */}
              <div style={{
                background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 'var(--r-md)', padding: '20px 24px', flexShrink: 0, minWidth: 200,
              }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.06, marginBottom: 12 }}>
                  Rates
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>Per Hour</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>
                    ₹{labor.hourlyRateWithMargin || '—'}
                  </div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12 }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>Per Day</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>
                    ₹{labor.dailyRateWithMargin || '—'}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 10 }}>
                  Incl. 15% platform fee
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <div style={{ maxWidth: 1100, margin: '-56px auto 0', padding: '0 48px 56px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

            {/* Left: tabs + details */}
            <div>
              <div className="tabs" style={{ background: 'white', borderRadius: 'var(--r-md) var(--r-md) 0 0', padding: '0 4px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', borderBottom: 'none' }}>
                {[
                  ['overview', '📋 Overview'],
                  ['skills', '🛠️ Skills & Quals'],
                  ['reviews', `⭐ Reviews (${reviews.length})`],
                ].map(([k, l]) => (
                  <button key={k} className={`tab ${activeTab === k ? 'active' : ''}`} onClick={() => setActiveTab(k)}>
                    {l}
                  </button>
                ))}
              </div>

              <div className="card" style={{ borderRadius: '0 var(--r-md) var(--r-md) var(--r-md)', marginTop: 0 }}>

                {/* Overview tab */}
                {activeTab === 'overview' && (
                  <div style={{ animation: 'fadeIn 0.3s ease' }}>
                    {/* About / bio */}
                    {labor.bio ? (
                      <div style={{ marginBottom: 28 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>About</h3>
                        <p style={{ fontSize: 15, color: 'var(--gray-warm)', lineHeight: 1.75 }}>{labor.bio}</p>
                      </div>
                    ) : null}

                    {/* Details grid */}
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Professional Details</h3>
                    <div className="grid-2" style={{ gap: 20, marginBottom: 24 }}>
                      {[
                        ['📍 Location', `${labor.city}, ${labor.state}${labor.pincode ? ` - ${labor.pincode}` : ''}`],
                        ['💼 Profession', `${profIcon} ${labor.profession?.charAt(0).toUpperCase() + labor.profession?.slice(1)}`],
                        ['⏳ Experience', `${labor.experienceYears || 0} years`],
                        ['📞 Contact', labor.user?.phone || '—'],
                        ['📧 Email', labor.user?.email || '—'],
                        ['📋 Jobs Done', labor.totalBookings || 0],
                      ].map(([label, value]) => (
                        <div key={label} style={{ padding: '14px', background: 'var(--bg)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                          <div style={{ fontSize: 11, color: 'var(--gray-warm)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.04, marginBottom: 5 }}>{label}</div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--earth)' }}>{value}</div>
                        </div>
                      ))}
                    </div>

                    {/* Rate breakdown */}
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Rate Breakdown</h3>
                    <div className="grid-2" style={{ gap: 16 }}>
                      {[
                        { type: 'Hourly', base: labor.hourlyRate, shown: labor.hourlyRateWithMargin, unit: '/hr' },
                        { type: 'Daily', base: labor.dailyRate, shown: labor.dailyRateWithMargin, unit: '/day' },
                      ].map(r => (
                        <div key={r.type} style={{
                          background: 'linear-gradient(135deg, var(--saffron) 0%, var(--saffron-dark) 100%)',
                          borderRadius: 'var(--r-md)', padding: '20px', color: 'white',
                        }}>
                          <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 6, fontWeight: 600 }}>{r.type} Rate</div>
                          <div style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 8 }}>
                            ₹{r.shown}<span style={{ fontSize: 14, opacity: 0.8, fontWeight: 400 }}>{r.unit}</span>
                          </div>
                          <div style={{ fontSize: 12, opacity: 0.65, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                            Worker earns ₹{r.base}{r.unit} · You pay ₹{r.shown}{r.unit}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills tab */}
                {activeTab === 'skills' && (
                  <div style={{ animation: 'fadeIn 0.3s ease' }}>
                    {labor.qualifications && (
                      <div style={{ marginBottom: 24 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Qualifications / शिक्षा</h3>
                        <div style={{
                          padding: '16px 18px', background: 'var(--saffron-pale)',
                          borderRadius: 'var(--r-sm)', border: '1px solid rgba(247,148,29,0.2)',
                          fontSize: 15, fontWeight: 500, color: 'var(--saffron-dark)',
                        }}>
                          🎓 {labor.qualifications}
                        </div>
                      </div>
                    )}

                    {labor.skills?.length > 0 ? (
                      <div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Skills</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                          {labor.skills.map(s => (
                            <div key={s} style={{
                              padding: '8px 18px', borderRadius: 24, fontSize: 14, fontWeight: 600,
                              background: 'white', color: 'var(--earth)',
                              border: `2px solid ${profColor}30`,
                              boxShadow: `0 2px 8px ${profColor}15`,
                              display: 'flex', alignItems: 'center', gap: 6,
                            }}>
                              <span style={{ color: profColor }}>✦</span>
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="empty-state" style={{ padding: 32 }}>
                        <p>No skills listed yet</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Reviews tab */}
                {activeTab === 'reviews' && (
                  <div style={{ animation: 'fadeIn 0.3s ease' }}>
                    {/* Rating summary */}
                    {reviews.length > 0 && (
                      <div style={{
                        display: 'flex', gap: 24, alignItems: 'center',
                        padding: '20px', background: 'var(--bg)', borderRadius: 'var(--r-sm)',
                        border: '1px solid var(--border)', marginBottom: 24,
                      }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
                            {labor.rating?.toFixed(1) || '0.0'}
                          </div>
                          <StarRow rating={labor.rating} size={20} />
                          <div style={{ fontSize: 12, color: 'var(--gray-warm)', marginTop: 4 }}>
                            {labor.totalReviews} reviews
                          </div>
                        </div>
                        <div style={{ flex: 1 }}>
                          {[5,4,3,2,1].map(n => {
                            const count = reviews.filter(r => r.rating === n).length;
                            const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                            return (
                              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span style={{ fontSize: 12, color: 'var(--gray-warm)', width: 8 }}>{n}</span>
                                <span style={{ color: '#F59E0B', fontSize: 12 }}>★</span>
                                <div style={{ flex: 1, height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--saffron)', borderRadius: 4, transition: 'width 0.5s' }} />
                                </div>
                                <span style={{ fontSize: 12, color: 'var(--gray-warm)', width: 20 }}>{count}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {reviews.length === 0 ? (
                      <div className="empty-state">
                        <div className="icon">⭐</div>
                        <h3>No reviews yet</h3>
                        <p>Be the first to hire and review this worker!</p>
                      </div>
                    ) : reviews.map(r => (
                      <div key={r._id} style={{
                        padding: '18px', background: 'var(--bg)', borderRadius: 'var(--r-sm)',
                        border: '1px solid var(--border)', marginBottom: 12,
                        transition: 'border-color 0.2s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--saffron-light)'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%',
                              background: 'linear-gradient(135deg, var(--saffron), var(--saffron-light))',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: 'white', fontWeight: 700, fontSize: 15,
                            }}>{r.hirer?.fullName?.[0]?.toUpperCase()}</div>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 14 }}>{r.hirer?.fullName}</div>
                              <div style={{ fontSize: 11, color: 'var(--gray-light)' }}>
                                {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <StarRow rating={r.rating} size={16} />
                            <span style={{ fontSize: 14, fontWeight: 700, color: '#F59E0B' }}>{r.rating}.0</span>
                          </div>
                        </div>
                        {r.comment && (
                          <p style={{ fontSize: 14, color: 'var(--gray-warm)', lineHeight: 1.65, margin: 0 }}>
                            "{r.comment}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Action card */}
            <div style={{ position: 'sticky', top: 88 }}>
              {/* Book card */}
              <div className="card" style={{ border: '2px solid var(--saffron-light)', marginBottom: 16 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>
                  Book {labor.user?.fullName?.split(' ')[0]}
                </h3>

                <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                  <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'var(--saffron-pale)', borderRadius: 'var(--r-sm)', border: '1px solid rgba(247,148,29,0.2)' }}>
                    <div style={{ fontSize: 11, color: 'var(--saffron-dark)', fontWeight: 600, marginBottom: 3 }}>HOURLY</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>₹{labor.hourlyRateWithMargin}</div>
                    <div style={{ fontSize: 10, color: 'var(--gray-warm)' }}>per hour</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'var(--saffron-pale)', borderRadius: 'var(--r-sm)', border: '1px solid rgba(247,148,29,0.2)' }}>
                    <div style={{ fontSize: 11, color: 'var(--saffron-dark)', fontWeight: 600, marginBottom: 3 }}>DAILY</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>₹{labor.dailyRateWithMargin}</div>
                    <div style={{ fontSize: 10, color: 'var(--gray-warm)' }}>per day</div>
                  </div>
                </div>

                {labor.isAvailable ? (
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 15 }}
                    onClick={() => {
                      if (!user) { navigate('/login'); return; }
                      if (user.role !== 'hirer') { toast.error('Only hirers can book workers'); return; }
                      navigate(`/labor/${id}`);
                    }}
                  >
                    📋 Book Now
                  </button>
                ) : (
                  <button className="btn" disabled style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 15, background: 'var(--border)', color: 'var(--gray-warm)' }}>
                    ○ Currently Unavailable
                  </button>
                )}

                {!user && (
                  <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--gray-warm)', marginTop: 12 }}>
                    <Link to="/login" style={{ color: 'var(--saffron)', fontWeight: 700 }}>Login as hirer</Link> to book
                  </p>
                )}
              </div>

              {/* Quick info card */}
              <div className="card">
                <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--gray-warm)', textTransform: 'uppercase', letterSpacing: 0.05 }}>
                  Quick Info
                </h4>
                {[
                  { icon: '📍', label: labor.city + ', ' + labor.state },
                  { icon: profIcon, label: labor.profession?.charAt(0).toUpperCase() + labor.profession?.slice(1) },
                  { icon: '⏳', label: `${labor.experienceYears || 0} years experience` },
                  { icon: '⭐', label: `Rated ${labor.rating?.toFixed(1) || '0.0'}/5.0` },
                  { icon: '✅', label: labor.approvalStatus === 'approved' ? 'Verified by Admin' : 'Under Verification' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ fontSize: 14, color: 'var(--earth)', fontWeight: 500 }}>{item.label}</span>
                  </div>
                ))}

                {labor.skills?.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--gray-warm)', marginBottom: 8, textTransform: 'uppercase' }}>Top Skills</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {labor.skills.slice(0, 4).map(s => (
                        <span key={s} style={{
                          padding: '4px 11px', borderRadius: 16, fontSize: 12, fontWeight: 500,
                          background: 'var(--saffron-pale)', color: 'var(--saffron-dark)',
                          border: '1px solid rgba(247,148,29,0.2)',
                        }}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ChatBot />
    </div>
  );
}
