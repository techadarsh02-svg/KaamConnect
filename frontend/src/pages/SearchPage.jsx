import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import { laborAPI } from '../services/api';

const PROFESSIONS = [
  { val: '', label: 'All Skills', icon: '🔍' },
  { val: 'plumber',      label: 'Plumber / प्लम्बर',          icon: '🔧' },
  { val: 'electrician',  label: 'Electrician / इलेक्ट्रीशियन', icon: '⚡' },
  { val: 'mason',        label: 'Mason / राजमिस्त्री',         icon: '🧱' },
  { val: 'carpenter',    label: 'Carpenter / बढ़ई',            icon: '🪚' },
  { val: 'cleaner',      label: 'Cleaner / सफाईकर्मी',         icon: '🧹' },
  { val: 'housekeeper',  label: 'Housekeeper',                 icon: '🏠' },
  { val: 'painter',      label: 'Painter / पेंटर',             icon: '🎨' },
  { val: 'welder',       label: 'Welder / वेल्डर',             icon: '🔥' },
  { val: 'driver',       label: 'Driver / ड्राइवर',            icon: '🚗' },
  { val: 'helper',       label: 'Helper / मज़दूर',             icon: '🤝' },
];

const CARD_COLORS = ['#3B82F6','#F59E0B','#EF4444','#10B981','#8B5CF6','#EC4899','#F97316','#06B6D4','#6366F1','#14B8A6'];

function StarRow({ rating }) {
  const full = Math.round(rating || 0);
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= full ? '#F59E0B' : '#E5E7EB', fontSize: 13 }}>★</span>
      ))}
    </span>
  );
}

function LaborCard({ labor, index }) {
  const navigate = useNavigate();
  const profIcon = PROFESSIONS.find(p => p.val === labor.profession)?.icon || '👷';
  const color = CARD_COLORS[index % CARD_COLORS.length];

  return (
    <div style={{
      background: 'white', borderRadius: 'var(--r-md)',
      border: '1.5px solid var(--border)', overflow: 'hidden',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      animation: `fadeInUp 0.5s ease ${index * 0.06}s both`,
      display: 'flex', flexDirection: 'column',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; e.currentTarget.style.borderColor = 'var(--saffron-light)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border)'; }}
    >
      {/* Color top bar */}
      <div style={{ height: 4, background: `linear-gradient(90deg, ${color}, ${color}99)` }} />

      <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header row */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
          {/* Avatar — click goes to profile */}
          <div
            onClick={() => navigate(`/worker/${labor._id}`)}
            style={{
              width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
              background: `linear-gradient(135deg, ${color}, ${color}BB)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, color: 'white', fontWeight: 700, cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            title="View full profile"
          >
            {labor.user?.fullName?.[0]?.toUpperCase() || '?'}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Name — click goes to profile */}
            <div
              onClick={() => navigate(`/worker/${labor._id}`)}
              style={{
                fontSize: 16, fontWeight: 700, cursor: 'pointer', color: 'var(--earth)',
                marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                transition: 'color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--saffron)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--earth)'}
              title="View full profile"
            >
              {labor.user?.fullName}
            </div>
            <div style={{ fontSize: 12, color: 'var(--gray-warm)', display: 'flex', alignItems: 'center', gap: 4 }}>
              {profIcon} {labor.profession?.charAt(0).toUpperCase() + labor.profession?.slice(1)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--gray-light)', marginTop: 1 }}>
              📍 {labor.city}, {labor.state}
            </div>
          </div>

          <div style={{
            padding: '3px 9px', borderRadius: 20, fontSize: 10, fontWeight: 700, flexShrink: 0,
            background: labor.isAvailable ? '#D1FAE5' : '#FEE2E2',
            color: labor.isAvailable ? '#065F46' : '#991B1B',
          }}>
            {labor.isAvailable ? '● Available' : '○ Busy'}
          </div>
        </div>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
          <StarRow rating={labor.rating} />
          <span style={{ fontSize: 12, color: 'var(--gray-warm)', fontWeight: 600 }}>
            {labor.rating?.toFixed(1) || '0.0'}
          </span>
          <span style={{ fontSize: 11, color: 'var(--gray-light)' }}>({labor.totalReviews || 0})</span>
        </div>

        {/* Skills */}
        {labor.skills?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
            {labor.skills.slice(0, 3).map(s => (
              <span key={s} style={{
                padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 600,
                background: 'var(--saffron-pale)', color: 'var(--saffron-dark)',
                border: '1px solid rgba(247,148,29,0.2)',
              }}>{s}</span>
            ))}
          </div>
        )}

        {/* Rates */}
        <div style={{ display: 'flex', gap: 12, paddingTop: 12, borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--gray-light)', textTransform: 'uppercase', letterSpacing: 0.04, marginBottom: 1 }}>Per Hour</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>
              ₹{labor.hourlyRateWithMargin || '—'}
            </div>
          </div>
          <div style={{ width: 1, background: 'var(--border)' }} />
          <div>
            <div style={{ fontSize: 10, color: 'var(--gray-light)', textTransform: 'uppercase', letterSpacing: 0.04, marginBottom: 1 }}>Per Day</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>
              ₹{labor.dailyRateWithMargin || '—'}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button
            onClick={() => navigate(`/worker/${labor._id}`)}
            className="btn btn-outline btn-sm"
            style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
          >
            👤 View Profile
          </button>
          <button
            onClick={() => navigate(`/labor/${labor._id}`)}
            className="btn btn-primary btn-sm"
            style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
            disabled={!labor.isAvailable}
          >
            📋 Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div style={{
      height: 280, borderRadius: 'var(--r-md)', overflow: 'hidden',
      border: '1px solid var(--border)',
      backgroundImage: 'linear-gradient(90deg, #f0ebe3 0%, #faf7f2 50%, #f0ebe3 100%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite',
    }} />
  );
}

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const [labors, setLabors]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [filters, setFilters] = useState({
    profession: searchParams.get('profession') || '',
    city:       searchParams.get('city') || '',
    minRate: '', maxRate: '',
  });

  const doSearch = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 12 };
      if (filters.profession) params.profession = filters.profession;
      if (filters.city)       params.city = filters.city;
      if (filters.minRate)    params.minRate = filters.minRate;
      if (filters.maxRate)    params.maxRate = filters.maxRate;
      const res = await laborAPI.search(params);
      const d = res.data.data;
      setLabors(d.labors || []);
      setTotal(d.total  || 0);
      setPage(d.page    || 1);
      setPages(d.pages  || 1);
    } catch { setLabors([]); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { doSearch(1); }, []);

  const handleSubmit = (e) => { e.preventDefault(); doSearch(1); };
  const setF = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 68 }}>

        {/* Hero bar */}
        <div style={{
          background: 'linear-gradient(135deg, var(--earth) 0%, var(--earth-2) 100%)',
          padding: '36px 48px', color: 'white',
        }}>
          <div style={{ maxWidth: 1240, margin: '0 auto' }}>
            <h1 style={{ fontSize: 34, fontWeight: 700, marginBottom: 4 }}>Find Skilled Workers</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>
              {total > 0 ? `${total} verified professionals` : 'Verified professionals'} ready to help · Click a name or avatar to see full profile
            </p>
          </div>
        </div>

        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '28px 48px 56px' }}>

          {/* Filter form */}
          <form onSubmit={handleSubmit} style={{
            background: 'white', borderRadius: 'var(--r-md)', padding: '20px 24px',
            border: '1.5px solid var(--border)', marginBottom: 24,
            boxShadow: 'var(--shadow-sm)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 130px 130px auto',
            gap: 14, alignItems: 'flex-end',
          }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Skill / Profession</label>
              <select value={filters.profession} onChange={e => setF('profession', e.target.value)}>
                {PROFESSIONS.map(p => (
                  <option key={p.val} value={p.val}>{p.icon} {p.label.split('/')[0].trim()}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>City / शहर / शहर</label>
              <input type="text" placeholder="Pune, Mumbai, Nashik..."
                value={filters.city} onChange={e => setF('city', e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Min ₹/day</label>
              <input type="number" placeholder="Min" min={0}
                value={filters.minRate} onChange={e => setF('minRate', e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Max ₹/day</label>
              <input type="number" placeholder="Max" min={0}
                value={filters.maxRate} onChange={e => setF('maxRate', e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: 50, padding: '0 24px', whiteSpace: 'nowrap' }}>
              🔍 Search
            </button>
          </form>

          {/* Profession pills */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
            {PROFESSIONS.map(p => (
              <button
                key={p.val}
                onClick={() => { setF('profession', p.val); setTimeout(() => doSearch(1), 50); }}
                style={{
                  padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  border: `2px solid ${filters.profession === p.val ? 'var(--saffron)' : 'var(--border)'}`,
                  background: filters.profession === p.val ? 'var(--saffron-pale)' : 'white',
                  color: filters.profession === p.val ? 'var(--saffron-dark)' : 'var(--gray-warm)',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                {p.icon} {p.label.split('/')[0].trim()}
              </button>
            ))}
          </div>

          {/* Results */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : labors.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <h3>No workers found</h3>
              <p>Try different filters or a different city</p>
              <button
                className="btn btn-primary"
                style={{ marginTop: 20 }}
                onClick={() => { setFilters({ profession: '', city: '', minRate: '', maxRate: '' }); setTimeout(() => doSearch(1), 50); }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <p style={{ color: 'var(--gray-warm)', fontSize: 14, fontWeight: 500 }}>
                  Showing <strong>{labors.length}</strong> of <strong>{total}</strong> verified workers
                </p>
                <span style={{ fontSize: 12, color: 'var(--gray-light)' }}>
                  Click name / avatar → full profile &nbsp;|&nbsp; "Book Now" → booking form
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
                {labors.map((labor, i) => (
                  <LaborCard key={labor._id} labor={labor} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 40 }}>
                  <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => doSearch(page - 1)}>← Prev</button>
                  {[...Array(pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => doSearch(i + 1)}
                      className={`btn btn-sm ${page === i + 1 ? 'btn-primary' : 'btn-outline'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => doSearch(page + 1)}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <ChatBot />
    </div>
  );
}
