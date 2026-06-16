import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import { bookingAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RAZORPAY_KEY = 'rzp_test_eakdm581rJzHzArEk9sE9wDr';

/* ── Load Razorpay script once ── */
function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/* ── Initiate Razorpay checkout ── */
async function initiatePayment({ booking, userName, userEmail, userPhone, onSuccess }) {
  const ok = await loadRazorpay();
  if (!ok) { toast.error('Razorpay failed to load. Check your internet.'); return; }

  const options = {
    key: RAZORPAY_KEY,
    amount: Math.round(booking.totalAmount * 100), // paise
    currency: 'INR',
    name: 'KaamConnect',
    description: `Booking for ${booking.laborProfile?.user?.fullName || 'Worker'} — ${booking.bookingType}`,
    image: 'https://i.imgur.com/n5tjHFD.png',
    handler: async (response) => {
      try {
        // Update payment status on backend
        await bookingAPI.updateStatus(booking._id, 'confirmed');
        toast.success('✅ Payment successful! Booking confirmed.');
        onSuccess(booking._id, response.razorpay_payment_id);
      } catch {
        toast.error('Payment recorded but status update failed. Contact support.');
      }
    },
    prefill: {
      name:  userName  || '',
      email: userEmail || '',
      contact: userPhone || '',
    },
    notes: {
      booking_id:   booking._id,
      labor_name:   booking.laborProfile?.user?.fullName || '',
      work_address: booking.workAddress || '',
    },
    theme: { color: '#F7941D' },
    modal: {
      ondismiss: () => toast('Payment cancelled.', { icon: 'ℹ️' }),
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
}

/* ── Review Modal ── */
function ReviewModal({ booking, onClose, onSubmit }) {
  const [rating, setRating]   = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await onSubmit(booking._id, rating, comment);
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(26,18,9,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20, backdropFilter: 'blur(4px)',
      animation: 'fadeIn 0.2s ease',
    }}>
      <div className="card" style={{ width: '100%', maxWidth: 440, animation: 'bounceIn 0.3s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700 }}>⭐ Leave a Review</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--gray-warm)' }}>✕</button>
        </div>
        <p style={{ color: 'var(--gray-warm)', fontSize: 14, marginBottom: 22 }}>
          How was your experience with <strong>{booking.laborProfile?.user?.fullName}</strong>?
        </p>
        <div className="form-group">
          <label>Your Rating</label>
          <div style={{ display: 'flex', gap: 10 }}>
            {[1,2,3,4,5].map(n => (
              <button key={n} type="button" onClick={() => setRating(n)} style={{
                width: 48, height: 48, borderRadius: 12, fontSize: 24,
                background: rating >= n ? '#FEF3C7' : 'var(--bg)',
                border: `2px solid ${rating >= n ? '#F59E0B' : 'var(--border)'}`,
                cursor: 'pointer', transition: 'all 0.15s',
                color: rating >= n ? '#F59E0B' : 'var(--gray-light)',
              }}>★</button>
            ))}
          </div>
          <div style={{ fontSize: 13, color: 'var(--gray-warm)', marginTop: 4 }}>
            {['','Poor','Fair','Good','Great','Excellent! 🎉'][rating]}
          </div>
        </div>
        <div className="form-group">
          <label>Comment (optional)</label>
          <textarea rows={3} placeholder="Describe your experience..."
            value={comment} onChange={e => setComment(e.target.value)}
            style={{ resize: 'none' }} />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={submit} disabled={loading}>
            {loading ? 'Submitting...' : '⭐ Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function HirerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [payingId, setPayingId]   = useState(null);

  useEffect(() => {
    bookingAPI.myBookings()
      .then(res => setBookings(res.data.data || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  const handleReview = async (bookingId, rating, comment) => {
    try {
      await reviewAPI.add({ bookingId, rating, comment });
      setBookings(bs => bs.map(b => b._id === bookingId ? { ...b, hasReview: true } : b));
      toast.success('Review submitted! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
      throw err;
    }
  };

  const handlePay = async (booking) => {
    setPayingId(booking._id);
    try {
      await initiatePayment({
        booking,
        userName:  user?.fullName,
        userEmail: user?.email,
        userPhone: user?.phone,
        onSuccess: (id, paymentId) => {
          setBookings(bs => bs.map(b =>
            b._id === id
              ? { ...b, paymentStatus: 'paid', status: 'confirmed' }
              : b
          ));
        },
      });
    } finally { setPayingId(null); }
  };

  const filterMap = {
    all:       bookings,
    pending:   bookings.filter(b => b.status === 'pending'),
    active:    bookings.filter(b => ['confirmed','in_progress'].includes(b.status)),
    completed: bookings.filter(b => b.status === 'completed'),
  };

  const stats = {
    active:    bookings.filter(b => ['confirmed','in_progress'].includes(b.status)).length,
    completed: bookings.filter(b => b.status === 'completed').length,
    spent:     bookings.filter(b => b.paymentStatus === 'paid').reduce((s,b) => s+(b.totalAmount||0), 0),
  };

  if (loading) return (
    <div><Navbar />
      <div className="loader"><div className="loader-spinner"/><span style={{ color:'var(--gray-warm)' }}>Loading...</span></div>
    </div>
  );

  return (
    <div>
      <Navbar />
      <div className="page">
        {/* Header */}
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:30,fontWeight:700 }}>My Bookings</h1>
            <p style={{ color:'var(--gray-warm)',marginTop:4 }}>
              Welcome, {user?.fullName?.split(' ')[0]}! 🙏
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/search')}>+ New Booking</button>
        </div>

        {/* Stats */}
        <div className="grid-3" style={{ marginBottom:24 }}>
          {[
            {icon:'🔨',label:'Active Bookings',value:stats.active,    color:'var(--saffron)'},
            {icon:'✅',label:'Completed',       value:stats.completed, color:'var(--success)'},
            {icon:'💸',label:'Total Spent',     value:`₹${stats.spent.toFixed(0)}`,color:'var(--earth)'},
          ].map(s=>(
            <div key={s.label} className="stat-card" style={{ animation:'fadeInUp 0.4s ease' }}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs">
          {Object.entries({all:'All',pending:'Pending',active:'Active',completed:'Completed'}).map(([key,label])=>(
            <button key={key} className={`tab ${tab===key?'active':''}`} onClick={()=>setTab(key)}>
              {label}
              {filterMap[key].length>0 && (
                <span style={{ marginLeft:6,background:'var(--saffron-pale)',color:'var(--saffron-dark)',borderRadius:10,padding:'1px 7px',fontSize:11 }}>
                  {filterMap[key].length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Booking list */}
        {filterMap[tab].length===0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <h3>No bookings here</h3>
            <p>Find skilled workers and book them now</p>
            <button className="btn btn-primary" style={{ marginTop:20 }} onClick={()=>navigate('/search')}>Find Workers</button>
          </div>
        ) : filterMap[tab].map(b=>(
          <div key={b._id} className="booking-card" style={{ animation:'fadeInUp 0.4s ease' }}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14 }}>
              <div style={{ display:'flex',gap:14,alignItems:'center' }}>
                <div style={{
                  width:48,height:48,borderRadius:'50%',flexShrink:0,
                  background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontSize:20,color:'white',fontWeight:700,cursor:'pointer',
                }}
                  onClick={()=>navigate(`/worker/${b.laborProfile?._id}`)}
                  title="View worker profile"
                >{b.laborProfile?.user?.fullName?.[0]}</div>
                <div>
                  <h4
                    style={{ fontSize:16,fontWeight:700,cursor:'pointer',color:'var(--earth)' }}
                    onClick={()=>navigate(`/worker/${b.laborProfile?._id}`)}
                    onMouseEnter={e=>e.target.style.color='var(--saffron)'}
                    onMouseLeave={e=>e.target.style.color='var(--earth)'}
                    title="View worker profile"
                  >{b.laborProfile?.user?.fullName}</h4>
                  <div style={{ fontSize:13,color:'var(--gray-warm)' }}>
                    {b.laborProfile?.profession?.charAt(0).toUpperCase()+b.laborProfile?.profession?.slice(1)} · {b.workCity}
                  </div>
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:24,fontWeight:800,color:'var(--saffron)',fontFamily:'var(--font-display)' }}>
                  ₹{b.totalAmount?.toFixed(0)}
                </div>
                <div style={{ display:'flex',gap:6,marginTop:4,justifyContent:'flex-end',flexWrap:'wrap' }}>
                  <span className={`badge badge-${b.status}`}>{b.status.replace('_',' ')}</span>
                  <span style={{
                    padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600,
                    background:b.paymentStatus==='paid'?'#D1FAE5':'#FEF3C7',
                    color:b.paymentStatus==='paid'?'#065F46':'#92400E',
                  }}>{b.paymentStatus==='paid'?'✅ Paid':'⏳ Unpaid'}</span>
                </div>
              </div>
            </div>

            {/* Date / time info */}
            <div style={{ display:'flex',gap:16,flexWrap:'wrap',fontSize:13,color:'var(--gray-warm)',marginBottom:12 }}>
              <span>📅 {new Date(b.startDate).toLocaleDateString('en-IN')}</span>
              <span>⏱ {b.bookingType==='hourly'
                ? `${b.startHour}:00–${b.endHour}:00 (${b.totalHours}h)`
                : `${b.totalDays} day(s)`}</span>
              <span>📍 {b.workAddress}, {b.workCity}</span>
            </div>

            {/* Pricing breakdown */}
            <div style={{
              display:'flex',gap:16,padding:'10px 14px',background:'var(--bg)',
              borderRadius:'var(--r-sm)',fontSize:13,marginBottom:12,flexWrap:'wrap',
            }}>
              <span>Labor: <strong>₹{b.laborRate?.toFixed(0)}</strong></span>
              <span>+ Platform (15%): <strong>₹{b.platformMargin?.toFixed(0)}</strong></span>
              <span style={{ color:'var(--saffron)',fontWeight:700 }}>= Total: ₹{b.totalAmount?.toFixed(0)}</span>
            </div>

            {/* Action buttons */}
            <div style={{ display:'flex',gap:10,flexWrap:'wrap' }}>
              {/* Pay Now button — Razorpay */}
              {b.paymentStatus==='unpaid' && b.status!=='cancelled' && (
                <button
                  className="btn btn-primary btn-sm"
                  disabled={payingId===b._id}
                  onClick={()=>handlePay(b)}
                  style={{ display:'flex',alignItems:'center',gap:6 }}
                >
                  {payingId===b._id ? (
                    <>
                      <span style={{ width:14,height:14,border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.7s linear infinite',display:'inline-block' }}/>
                      Processing...
                    </>
                  ) : '💳 Pay Now'}
                </button>
              )}

              {b.status==='completed' && !b.hasReview && b.paymentStatus==='paid' && (
                <button className="btn btn-sm btn-outline" onClick={()=>setReviewModal(b)}>⭐ Leave Review</button>
              )}
              {b.hasReview && (
                <span style={{ fontSize:13,color:'var(--success)',fontWeight:600,display:'flex',alignItems:'center',gap:4,padding:'6px 0' }}>✅ Reviewed</span>
              )}
              <button className="btn btn-sm btn-outline" onClick={()=>navigate(`/worker/${b.laborProfile?._id}`)}>👤 View Worker</button>
            </div>
          </div>
        ))}
      </div>

      {reviewModal && (
        <ReviewModal
          booking={reviewModal}
          onClose={()=>setReviewModal(null)}
          onSubmit={handleReview}
        />
      )}
      <ChatBot />
    </div>
  );
}
