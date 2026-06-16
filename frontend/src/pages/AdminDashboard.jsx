import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';
import { adminAPI } from '../services/api';

/* ─── Confirmation dialog ─────────────────────────── */
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position:'fixed',inset:0,background:'rgba(26,18,9,0.7)',
      display:'flex',alignItems:'center',justifyContent:'center',
      zIndex:2000,padding:20,backdropFilter:'blur(4px)',
    }}>
      <div className="card" style={{ maxWidth:380,width:'100%',textAlign:'center' }}>
        <div style={{ fontSize:40,marginBottom:14 }}>⚠️</div>
        <h3 style={{ fontSize:18,fontWeight:700,marginBottom:8 }}>Are you sure?</h3>
        <p style={{ color:'var(--gray-warm)',fontSize:14,marginBottom:24,lineHeight:1.6 }}>{message}</p>
        <div style={{ display:'flex',gap:10 }}>
          <button className="btn btn-outline" style={{ flex:1,justifyContent:'center' }} onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" style={{ flex:1,justifyContent:'center' }} onClick={onConfirm}>Yes, Remove</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Approval / View Modal ───────────────────────── */
function WorkerModal({ labor, onClose, onApprove, onReject, onRemove }) {
  const [remarks, setRemarks] = useState(labor.adminRemarks || '');
  const [loading, setLoading] = useState(false);
  const [action, setAction]   = useState('');   // 'approve' | 'reject'
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handle = async (status) => {
    setLoading(true); setAction(status);
    try {
      if (status === 'approved') await onApprove(labor._id, remarks);
      else                       await onReject(labor._id, remarks);
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed');
    } finally { setLoading(false); setAction(''); }
  };

  return (
    <>
      <div style={{
        position:'fixed',inset:0,background:'rgba(26,18,9,0.65)',
        display:'flex',alignItems:'center',justifyContent:'center',
        zIndex:1000,padding:20,backdropFilter:'blur(4px)',
      }}>
        <div className="card" style={{
          width:'100%',maxWidth:600,maxHeight:'92vh',overflowY:'auto',
          animation:'bounceIn 0.3s ease',
        }}>
          {/* Header */}
          <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16 }}>
            <div>
              <h3 style={{ fontSize:20,fontWeight:700 }}>Worker Review</h3>
              <p style={{ color:'var(--gray-warm)',fontSize:13 }}>Verify details before approving or rejecting</p>
            </div>
            <button onClick={onClose} style={{ background:'none',border:'none',fontSize:22,cursor:'pointer',color:'var(--gray-warm)',lineHeight:1 }}>✕</button>
          </div>

          {/* Current status banner */}
          <div style={{
            padding:'10px 16px',borderRadius:'var(--r-sm)',marginBottom:20,
            background: labor.approvalStatus==='approved'?'#D1FAE5': labor.approvalStatus==='rejected'?'#FEE2E2':'#FEF3C7',
            color:       labor.approvalStatus==='approved'?'#065F46': labor.approvalStatus==='rejected'?'#991B1B':'#92400E',
            fontWeight:700,fontSize:13,display:'flex',alignItems:'center',gap:8,
          }}>
            <span style={{ fontSize:18 }}>
              {labor.approvalStatus==='approved'?'✅': labor.approvalStatus==='rejected'?'❌':'⏳'}
            </span>
            Current Status: {labor.approvalStatus?.toUpperCase()}
            {labor.adminRemarks && <span style={{ fontWeight:400,opacity:0.8 }}> — "{labor.adminRemarks}"</span>}
          </div>

          {/* Worker info grid */}
          <div style={{ background:'var(--bg)',borderRadius:'var(--r-sm)',padding:20,marginBottom:20 }}>
            <div style={{ display:'flex',gap:14,alignItems:'center',marginBottom:18,paddingBottom:16,borderBottom:'1px solid var(--border)' }}>
              <div style={{
                width:56,height:56,borderRadius:'50%',flexShrink:0,
                background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                display:'flex',alignItems:'center',justifyContent:'center',
                fontSize:24,color:'white',fontWeight:700,
              }}>{labor.user?.fullName?.[0]?.toUpperCase()}</div>
              <div>
                <div style={{ fontSize:18,fontWeight:700 }}>{labor.user?.fullName}</div>
                <div style={{ fontSize:13,color:'var(--gray-warm)' }}>{labor.user?.email} · {labor.user?.phone}</div>
              </div>
            </div>

            <div className="grid-2" style={{ gap:14 }}>
              {[
                ['Profession',     labor.profession?.charAt(0).toUpperCase()+labor.profession?.slice(1)],
                ['City / State',   `${labor.city||'—'}, ${labor.state||'—'}`],
                ['Pincode',        labor.pincode||'—'],
                ['Experience',     `${labor.experienceYears||0} years`],
                ['Qualifications', labor.qualifications||'Not specified'],
                ['Aadhaar No.',    labor.aadhaarNumber ? `XXXX-XXXX-${labor.aadhaarNumber.slice(-4)}` : '—'],
                ['PAN Card',       labor.panNumber||'—'],
                ['Hourly Rate',    labor.hourlyRate ? `₹${labor.hourlyRate}/hr` : '—'],
                ['Daily Rate',     labor.dailyRate  ? `₹${labor.dailyRate}/day` : '—'],
                ['Applied On',     new Date(labor.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})],
              ].map(([label,value])=>(
                <div key={label}>
                  <div style={{ fontSize:11,color:'var(--gray-warm)',fontWeight:700,textTransform:'uppercase',letterSpacing:0.04,marginBottom:3 }}>{label}</div>
                  <div style={{ fontSize:14,fontWeight:500,color:'var(--earth)' }}>{value}</div>
                </div>
              ))}
            </div>

            {labor.bio && (
              <div style={{ marginTop:14,paddingTop:14,borderTop:'1px solid var(--border)' }}>
                <div style={{ fontSize:11,color:'var(--gray-warm)',fontWeight:700,marginBottom:5,textTransform:'uppercase' }}>Bio</div>
                <p style={{ fontSize:14,color:'var(--earth)',lineHeight:1.6 }}>{labor.bio}</p>
              </div>
            )}

            {labor.skills?.length>0 && (
              <div style={{ marginTop:14,paddingTop:14,borderTop:'1px solid var(--border)' }}>
                <div style={{ fontSize:11,color:'var(--gray-warm)',fontWeight:700,marginBottom:8,textTransform:'uppercase' }}>Skills</div>
                <div style={{ display:'flex',flexWrap:'wrap',gap:6 }}>
                  {labor.skills.map(s=>(
                    <span key={s} style={{ padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:500,background:'var(--saffron-pale)',color:'var(--saffron-dark)',border:'1px solid rgba(247,148,29,0.2)' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Documents */}
            <div style={{ marginTop:14,paddingTop:14,borderTop:'1px solid var(--border)' }}>
              <div style={{ fontSize:11,color:'var(--gray-warm)',fontWeight:700,marginBottom:8,textTransform:'uppercase' }}>Documents Uploaded</div>
              <div style={{ display:'flex',gap:10 }}>
                {[
                  { label:'Aadhaar', ok:!!labor.aadhaarFile },
                  { label:'PAN Card', ok:!!labor.panFile },
                  { label:'Photo',   ok:!!labor.profilePhoto },
                ].map(d=>(
                  <div key={d.label} style={{
                    padding:'6px 12px',borderRadius:8,fontSize:12,fontWeight:600,
                    background:d.ok?'#D1FAE5':'#FEE2E2',
                    color:d.ok?'#065F46':'#991B1B',
                    border:`1px solid ${d.ok?'#6EE7B7':'#FCA5A5'}`,
                  }}>{d.ok?'✅':'❌'} {d.label}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Remarks input */}
          <div className="form-group">
            <label>Admin Remarks (shown to worker)</label>
            <textarea rows={2} placeholder="Reason for rejection or approval notes..."
              value={remarks} onChange={e=>setRemarks(e.target.value)} style={{ resize:'none' }} />
          </div>

          {/* Action buttons */}
          <div style={{ display:'flex',gap:10,flexWrap:'wrap' }}>
            <button className="btn btn-outline" style={{ flex:1,justifyContent:'center' }} onClick={onClose} disabled={loading}>Cancel</button>
            <button className="btn btn-danger"  style={{ flex:1,justifyContent:'center' }} onClick={()=>handle('rejected')} disabled={loading}>
              {loading&&action==='rejected'?'Rejecting...':'❌ Reject'}
            </button>
            <button className="btn btn-success" style={{ flex:1,justifyContent:'center' }} onClick={()=>handle('approved')} disabled={loading}>
              {loading&&action==='approved'?(
                <span style={{ display:'flex',alignItems:'center',gap:6 }}>
                  <span style={{ width:16,height:16,border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.7s linear infinite',display:'inline-block' }}/>
                  Approving...
                </span>
              ):'✅ Approve'}
            </button>
            <button
              className="btn btn-danger" style={{ background:'#7F1D1D',justifyContent:'center' }}
              onClick={()=>setConfirmRemove(true)} disabled={loading}
              title="Permanently remove this worker"
            >🗑️ Remove</button>
          </div>
        </div>
      </div>

      {confirmRemove && (
        <ConfirmModal
          message={`This will permanently remove ${labor.user?.fullName}'s profile, all their bookings and reviews, and suspend their account. This cannot be undone.`}
          onConfirm={async ()=>{ setConfirmRemove(false); await onRemove(labor._id); onClose(); }}
          onCancel={()=>setConfirmRemove(false)}
        />
      )}
    </>
  );
}

/* ─── Main Admin Dashboard ────────────────────────── */
export default function AdminDashboard() {
  const [stats,      setStats]      = useState(null);
  const [pending,    setPending]    = useState([]);
  const [allLabors,  setAllLabors]  = useState([]);
  const [tab,        setTab]        = useState('overview');
  const [loading,    setLoading]    = useState(true);
  const [modal,      setModal]      = useState(null);
  const [searchQ,    setSearchQ]    = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const [d, p, a] = await Promise.all([adminAPI.dashboard(), adminAPI.pending(), adminAPI.allLabors()]);
      setStats(d.data.data);
      setPending(p.data.data || []);
      setAllLabors(a.data.data || []);
    } catch (err) {
      toast.error('Failed to load: ' + (err.response?.data?.message || err.message));
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  /* approve */
  const handleApprove = async (id, remarks) => {
    const res = await adminAPI.approve(id, { status:'approved', remarks });
    if (!res.data.success) throw new Error(res.data.message);
    // instantly update lists
    setPending(l => l.filter(x => x._id !== id));
    setAllLabors(l => l.map(x => x._id===id ? { ...x, approvalStatus:'approved', adminRemarks:remarks } : x));
    setStats(s => s ? { ...s, pendingLabors: Math.max(0,(s.pendingLabors||1)-1), totalLabors:(s.totalLabors||0)+1 } : s);
    toast.success('✅ Worker approved!');
  };

  /* reject */
  const handleReject = async (id, remarks) => {
    const res = await adminAPI.approve(id, { status:'rejected', remarks });
    if (!res.data.success) throw new Error(res.data.message);
    setPending(l => l.filter(x => x._id !== id));
    setAllLabors(l => l.map(x => x._id===id ? { ...x, approvalStatus:'rejected', adminRemarks:remarks } : x));
    setStats(s => s ? { ...s, pendingLabors: Math.max(0,(s.pendingLabors||1)-1) } : s);
    toast.success('❌ Worker rejected');
  };

  /* remove */
  const handleRemove = async (id) => {
    try {
      await adminAPI.remove(id);
      setPending(l => l.filter(x => x._id !== id));
      setAllLabors(l => l.filter(x => x._id !== id));
      toast.success('🗑️ Worker removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Remove failed');
    }
  };

  const filtered = allLabors.filter(l => {
    const q = searchQ.toLowerCase();
    const matchSearch = !searchQ ||
      l.user?.fullName?.toLowerCase().includes(q) ||
      l.city?.toLowerCase().includes(q) ||
      l.profession?.toLowerCase().includes(q) ||
      l.user?.email?.toLowerCase().includes(q);
    const matchStatus = statusFilter==='all' || l.approvalStatus===statusFilter;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div><Navbar />
      <div className="loader"><div className="loader-spinner"/><span style={{ color:'var(--gray-warm)' }}>Loading admin...</span></div>
    </div>
  );

  const statusBadge = (s) => {
    const map = {
      approved: { bg:'#D1FAE5', color:'#065F46', icon:'✅' },
      rejected: { bg:'#FEE2E2', color:'#991B1B', icon:'❌' },
      pending:  { bg:'#FEF3C7', color:'#92400E', icon:'⏳' },
    };
    const cfg = map[s] || map.pending;
    return (
      <span style={{ padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:700,background:cfg.bg,color:cfg.color }}>
        {cfg.icon} {s?.toUpperCase()}
      </span>
    );
  };

  return (
    <div>
      <Navbar />
      <div className="page">
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:30,fontWeight:700 }}>🛡️ Admin Dashboard</h1>
            <p style={{ color:'var(--gray-warm)',marginTop:4 }}>Manage workers, verify documents, monitor revenue.</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={loadData}>🔄 Refresh</button>
        </div>

        {/* Stats */}
        {stats && (
          <>
            <div className="grid-4" style={{ marginBottom:20 }}>
              {[
                { icon:'👷', label:'Approved Workers', value:stats.totalLabors,    color:'var(--success)',  alert:false },
                { icon:'⏳', label:'Pending Approval', value:stats.pendingLabors,  color:'var(--warning)', alert:stats.pendingLabors>0 },
                { icon:'🔍', label:'Total Hirers',     value:stats.totalHirers,    color:'var(--saffron)', alert:false },
                { icon:'📋', label:'Total Bookings',   value:stats.totalBookings,  color:'var(--earth)',   alert:false },
              ].map(s=>(
                <div key={s.label} className="stat-card" style={{ border:s.alert?'2px solid var(--warning)':'1px solid var(--border)',animation:'fadeInUp 0.4s ease' }}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div className="grid-2" style={{ marginBottom:28,gap:20 }}>
              <div style={{ background:'linear-gradient(135deg,var(--earth) 0%,var(--earth-3) 100%)',borderRadius:'var(--r-md)',padding:'26px 30px',color:'white' }}>
                <div style={{ fontSize:12,opacity:0.5,marginBottom:8,fontWeight:700,textTransform:'uppercase' }}>Total Revenue</div>
                <div style={{ fontSize:40,fontWeight:800,fontFamily:'var(--font-display)' }}>₹{(stats.totalRevenue||0).toLocaleString('en-IN')}</div>
              </div>
              <div style={{ background:'linear-gradient(135deg,var(--saffron) 0%,var(--saffron-dark) 100%)',borderRadius:'var(--r-md)',padding:'26px 30px',color:'white' }}>
                <div style={{ fontSize:12,opacity:0.8,marginBottom:8,fontWeight:700,textTransform:'uppercase' }}>Platform Earnings (15%)</div>
                <div style={{ fontSize:40,fontWeight:800,fontFamily:'var(--font-display)' }}>₹{(stats.platformEarnings||0).toLocaleString('en-IN')}</div>
              </div>
            </div>
          </>
        )}

        {/* Tabs */}
        <div className="tabs">
          {[['overview',`⏳ Pending (${pending.length})`],['all',`👷 All Workers (${allLabors.length})`]].map(([k,l])=>(
            <button key={k} className={`tab ${tab===k?'active':''}`} onClick={()=>setTab(k)}>{l}</button>
          ))}
        </div>

        {/* Pending tab */}
        {tab==='overview' && (
          <div>
            {pending.length===0 ? (
              <div className="empty-state"><div className="icon">🎉</div><h3>All caught up!</h3><p>No pending approvals right now</p></div>
            ) : pending.map(labor=>(
              <div key={labor._id} className="booking-card" style={{ animation:'fadeInUp 0.4s ease' }}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start' }}>
                  <div style={{ display:'flex',gap:14,alignItems:'center' }}>
                    <div style={{
                      width:52,height:52,borderRadius:'50%',flexShrink:0,
                      background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      fontSize:22,color:'white',fontWeight:700,
                    }}>{labor.user?.fullName?.[0]?.toUpperCase()}</div>
                    <div>
                      <h4 style={{ fontSize:16,fontWeight:700 }}>{labor.user?.fullName}</h4>
                      <div style={{ fontSize:13,color:'var(--gray-warm)',marginTop:2 }}>{labor.user?.email} · {labor.user?.phone}</div>
                      <div style={{ fontSize:13,color:'var(--gray-warm)',marginTop:2 }}>
                        {labor.profession?.charAt(0).toUpperCase()+labor.profession?.slice(1)} · 📍 {labor.city}, {labor.state}
                      </div>
                    </div>
                  </div>
                  <div style={{ display:'flex',gap:8,flexShrink:0 }}>
                    <button className="btn btn-primary btn-sm" onClick={()=>setModal(labor)}>Review →</button>
                  </div>
                </div>
                <div style={{ display:'flex',gap:16,flexWrap:'wrap',fontSize:13,color:'var(--gray-warm)',marginTop:12 }}>
                  <span>💰 ₹{labor.hourlyRate||'—'}/hr · ₹{labor.dailyRate||'—'}/day</span>
                  <span>🎓 {labor.qualifications||'Not specified'}</span>
                  <span>⏳ {labor.experienceYears||0} yrs</span>
                  <span>📅 {new Date(labor.createdAt).toLocaleDateString('en-IN')}</span>
                  <span style={{ color:labor.aadhaarFile?'var(--success)':'var(--danger)' }}>{labor.aadhaarFile?'✅':'❌'} Aadhaar</span>
                  <span style={{ color:labor.panFile?'var(--success)':'var(--danger)' }}>{labor.panFile?'✅':'❌'} PAN</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* All workers tab */}
        {tab==='all' && (
          <div>
            <div style={{ display:'flex',gap:12,marginBottom:20,flexWrap:'wrap' }}>
              <input type="text" placeholder="🔍 Search by name, city, profession, email..."
                value={searchQ} onChange={e=>setSearchQ(e.target.value)}
                style={{ flex:1,minWidth:260,padding:'11px 16px',border:'2px solid var(--border)',borderRadius:'var(--r-sm)',fontSize:14,fontFamily:'var(--font-body)',outline:'none' }}
                onFocus={e=>e.target.style.borderColor='var(--saffron)'}
                onBlur={e=>e.target.style.borderColor='var(--border)'}
              />
              <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}
                style={{ padding:'11px 16px',border:'2px solid var(--border)',borderRadius:'var(--r-sm)',fontSize:14,fontFamily:'var(--font-body)',outline:'none',background:'white',cursor:'pointer' }}>
                <option value="all">All Status</option>
                <option value="pending">⏳ Pending</option>
                <option value="approved">✅ Approved</option>
                <option value="rejected">❌ Rejected</option>
              </select>
            </div>

            <div style={{ background:'white',borderRadius:'var(--r-md)',border:'1px solid var(--border)',overflow:'hidden',boxShadow:'var(--shadow-sm)' }}>
              <table style={{ width:'100%',borderCollapse:'collapse',fontSize:14 }}>
                <thead style={{ background:'var(--bg)' }}>
                  <tr>
                    {['Worker','Profession','City','Rate/Day','Rating','Status','Actions'].map(h=>(
                      <th key={h} style={{ padding:'13px 16px',textAlign:'left',fontWeight:700,fontSize:11,color:'var(--gray-warm)',textTransform:'uppercase',letterSpacing:0.06,borderBottom:'2px solid var(--border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l,i)=>(
                    <tr key={l._id} style={{ borderBottom:'1px solid var(--border)',background:i%2===0?'white':'var(--bg)',transition:'background 0.15s' }}
                      onMouseEnter={e=>e.currentTarget.style.background='var(--saffron-pale)'}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2===0?'white':'var(--bg)'}
                    >
                      <td style={{ padding:'13px 16px' }}>
                        <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                          <div style={{
                            width:34,height:34,borderRadius:'50%',flexShrink:0,
                            background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                            display:'flex',alignItems:'center',justifyContent:'center',
                            fontSize:14,color:'white',fontWeight:700,
                          }}>{l.user?.fullName?.[0]?.toUpperCase()}</div>
                          <div>
                            <div style={{ fontWeight:700 }}>{l.user?.fullName}</div>
                            <div style={{ fontSize:11,color:'var(--gray-light)' }}>{l.user?.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding:'13px 16px',textTransform:'capitalize' }}>{l.profession}</td>
                      <td style={{ padding:'13px 16px' }}>{l.city||'—'}</td>
                      <td style={{ padding:'13px 16px',fontWeight:700,color:'var(--saffron)' }}>{l.dailyRateWithMargin?`₹${l.dailyRateWithMargin}`:'—'}</td>
                      <td style={{ padding:'13px 16px' }}>⭐ {l.rating?.toFixed(1)||'0.0'}</td>
                      <td style={{ padding:'13px 16px' }}>{statusBadge(l.approvalStatus)}</td>
                      <td style={{ padding:'13px 16px' }}>
                        <div style={{ display:'flex',gap:6 }}>
                          <button className="btn btn-sm btn-outline" onClick={()=>setModal(l)} style={{ fontSize:11 }}>
                            {l.approvalStatus==='pending'?'Review':'View'}
                          </button>
                          <button
                            className="btn btn-sm"
                            style={{ fontSize:11,background:'#7F1D1D',color:'white',padding:'6px 10px' }}
                            onClick={async()=>{
                              if(window.confirm(`Remove ${l.user?.fullName}? This cannot be undone.`)){
                                await handleRemove(l._id);
                              }
                            }}
                            title="Remove worker permanently"
                          >🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length===0 && (
                <div className="empty-state" style={{ padding:40 }}>
                  <div className="icon">🔍</div><p>No workers match your search</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {modal && (
        <WorkerModal
          labor={modal}
          onClose={()=>setModal(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          onRemove={handleRemove}
        />
      )}
      <ChatBot />
    </div>
  );
}
