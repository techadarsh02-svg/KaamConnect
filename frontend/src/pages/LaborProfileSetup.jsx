import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { laborAPI } from '../services/api';

const STEPS = ['Personal & Address', 'Documents', 'Professional', 'Set Your Rates'];
const PROFESSIONS = ['plumber','electrician','mason','carpenter','cleaner','housekeeper','painter','welder','driver','helper','other'];

function StepIndicator({ current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 40 }}>
      {STEPS.map((step, i) => (
        <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: i < current ? 'var(--success)' : i === current ? 'var(--saffron)' : 'var(--border)',
              color: i <= current ? 'white' : 'var(--gray-warm)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 14, transition: 'all 0.3s',
              boxShadow: i === current ? '0 4px 12px rgba(247,148,29,0.4)' : 'none',
              fontFamily: 'var(--font-display)',
            }}>
              {i < current ? '✓' : i + 1}
            </div>
            <div style={{
              fontSize: 11, marginTop: 6, fontWeight: 600, whiteSpace: 'nowrap',
              color: i === current ? 'var(--saffron)' : i < current ? 'var(--success)' : 'var(--gray-light)',
            }}>{step}</div>
          </div>
          {i < STEPS.length - 1 && (
            <div style={{
              flex: 1, height: 3, margin: '0 8px', marginBottom: 20,
              background: i < current ? 'var(--success)' : 'var(--border)',
              borderRadius: 2, transition: 'background 0.4s',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

function FileUploadBox({ label, field, files, setFiles, accept = 'image/*,.pdf', required }) {
  const file = files[field];
  return (
    <div className="form-group">
      <label>{label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}</label>
      <div
        onClick={() => document.getElementById(`fu-${field}`).click()}
        style={{
          border: `2px dashed ${file ? 'var(--success)' : 'var(--border)'}`,
          borderRadius: 'var(--r-sm)', padding: '28px 20px', textAlign: 'center',
          cursor: 'pointer', background: file ? '#F0FFF4' : 'var(--bg)',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => { if (!file) e.currentTarget.style.borderColor = 'var(--saffron)'; e.currentTarget.style.background = file ? '#F0FFF4' : 'var(--saffron-pale)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = file ? 'var(--success)' : 'var(--border)'; e.currentTarget.style.background = file ? '#F0FFF4' : 'var(--bg)'; }}
      >
        <input id={`fu-${field}`} type="file" accept={accept} style={{ display: 'none' }}
          onChange={e => setFiles(f => ({ ...f, [field]: e.target.files[0] }))} />
        {file ? (
          <>
            <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
            <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: 14 }}>{file.name}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-light)', marginTop: 4 }}>Click to replace</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📄</div>
            <div style={{ fontWeight: 600, color: 'var(--gray-warm)', fontSize: 14 }}>Upload {label}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-light)', marginTop: 4 }}>JPG, PNG or PDF · Max 10MB</div>
          </>
        )}
      </div>
    </div>
  );
}

export default function LaborProfileSetup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState({ aadhaar: null, pan: null, photo: null });
  const [form, setForm] = useState({
    address: '', city: '', state: '', pincode: '',
    aadhaarNumber: '', panNumber: '',
    profession: 'plumber', qualifications: '', experienceYears: '', skills: '', bio: '',
    hourlyRate: '', dailyRate: '',
  });

  const u = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    if (step === 0) {
      if (!form.city || !form.state || !form.pincode) { toast.error('Fill in all address fields'); return false; }
    }
    if (step === 1) {
      if (form.aadhaarNumber.length !== 12) { toast.error('Aadhaar must be 12 digits'); return false; }
      if (form.panNumber.length !== 10) { toast.error('PAN must be 10 characters'); return false; }
    }
    if (step === 3) {
      if (!form.hourlyRate || !form.dailyRate) { toast.error('Set both your rates'); return false; }
    }
    return true;
  };

  const next = () => { if (validate()) setStep(s => s + 1); };
  const back = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      const data = {
        ...form,
        experienceYears: parseInt(form.experienceYears) || 0,
        hourlyRate: parseFloat(form.hourlyRate),
        dailyRate: parseFloat(form.dailyRate),
      };
      fd.append('data', JSON.stringify(data));
      if (files.aadhaar) fd.append('aadhaar', files.aadhaar);
      if (files.pan) fd.append('pan', files.pan);
      if (files.photo) fd.append('photo', files.photo);
      await laborAPI.saveProfile(fd);
      toast.success('Profile submitted! Admin will approve within 24 hours. 🙏');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  const margin = 0.15;
  const hirerHourly = form.hourlyRate ? (parseFloat(form.hourlyRate) * (1 + margin)).toFixed(0) : null;
  const hirerDaily = form.dailyRate ? (parseFloat(form.dailyRate) * (1 + margin)).toFixed(0) : null;

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 68, background: 'var(--bg)', minHeight: '100vh' }}>
        {/* Banner */}
        <div style={{
          background: 'linear-gradient(135deg, var(--earth) 0%, var(--earth-3) 100%)',
          padding: '32px 48px', color: 'white', textAlign: 'center',
        }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 6 }}>👷 Setup Your Worker Profile</h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15 }}>
            Complete all 4 steps to start receiving bookings. Admin verifies within 24 hours.
          </p>
        </div>

        <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 24px' }}>
          <StepIndicator current={step} />

          <div className="card" style={{ animation: 'fadeInUp 0.4s ease' }}>

            {/* Step 0: Address */}
            {step === 0 && (
              <div>
                <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>📍 Personal & Address Details</h3>
                <p style={{ color: 'var(--gray-warm)', fontSize: 14, marginBottom: 24 }}>
                  This helps hirers in your city find you easily.
                </p>
                <FileUploadBox label="Profile Photo" field="photo" files={files} setFiles={setFiles} accept="image/*" />
                <div className="form-group">
                  <label>Full Address</label>
                  <textarea rows={2} placeholder="Flat/House No., Street, Area/Locality"
                    value={form.address} onChange={e => u('address', e.target.value)}
                    style={{ resize: 'none' }} />
                </div>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div className="form-group">
                    <label>City <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="text" placeholder="Pune" value={form.city} onChange={e => u('city', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>State <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="text" placeholder="Maharashtra" value={form.state} onChange={e => u('state', e.target.value)} />
                  </div>
                </div>
                <div className="form-group" style={{ maxWidth: 200 }}>
                  <label>Pincode <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="text" placeholder="411001" maxLength={6} value={form.pincode}
                    onChange={e => u('pincode', e.target.value.replace(/\D/g, ''))} />
                </div>
              </div>
            )}

            {/* Step 1: Documents */}
            {step === 1 && (
              <div>
                <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>🪪 Government Documents</h3>
                <div style={{
                  background: 'rgba(247,148,29,0.08)', border: '1px solid rgba(247,148,29,0.2)',
                  borderRadius: 'var(--r-sm)', padding: '12px 16px', marginBottom: 24, fontSize: 13, color: 'var(--saffron-dark)',
                }}>
                  🔒 Your documents are encrypted and only visible to our verification team. They will not be shared with hirers.
                </div>
                <div className="form-group">
                  <label>Aadhaar Number <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="text" placeholder="12-digit Aadhaar number" maxLength={12}
                    value={form.aadhaarNumber} onChange={e => u('aadhaarNumber', e.target.value.replace(/\D/g, ''))} />
                </div>
                <FileUploadBox label="Aadhaar Card (Front & Back)" field="aadhaar" files={files} setFiles={setFiles} required />

                <div style={{ margin: '8px 0 24px', borderTop: '1px solid var(--border)' }} />

                <div className="form-group">
                  <label>PAN Card Number <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="text" placeholder="ABCDE1234F" maxLength={10}
                    value={form.panNumber} onChange={e => u('panNumber', e.target.value.toUpperCase())} />
                </div>
                <FileUploadBox label="PAN Card" field="pan" files={files} setFiles={setFiles} required />
              </div>
            )}

            {/* Step 2: Professional */}
            {step === 2 && (
              <div>
                <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>💼 Professional Details</h3>
                <p style={{ color: 'var(--gray-warm)', fontSize: 14, marginBottom: 24 }}>Tell hirers about your skills and experience.</p>

                <div className="form-group">
                  <label>Your Profession / काम <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <select value={form.profession} onChange={e => u('profession', e.target.value)}>
                    {PROFESSIONS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                  </select>
                </div>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div className="form-group">
                    <label>Qualifications / योग्यता</label>
                    <input type="text" placeholder="ITI, 10th Pass, Diploma..." value={form.qualifications}
                      onChange={e => u('qualifications', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Years of Experience</label>
                    <input type="number" min={0} max={50} placeholder="e.g. 5" value={form.experienceYears}
                      onChange={e => u('experienceYears', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Skills (comma separated)</label>
                  <input type="text" placeholder="e.g. Pipe fitting, Bathroom fitting, Motor repair"
                    value={form.skills} onChange={e => u('skills', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>About Yourself / अपने बारे में</label>
                  <textarea rows={3} placeholder="Tell hirers about yourself, your work style, areas you serve..."
                    value={form.bio} onChange={e => u('bio', e.target.value)} style={{ resize: 'vertical' }} />
                </div>
              </div>
            )}

            {/* Step 3: Rates */}
            {step === 3 && (
              <div>
                <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>💰 Set Your Rates</h3>
                <div style={{
                  background: '#D1FAE5', border: '1px solid #6EE7B7',
                  borderRadius: 'var(--r-sm)', padding: '12px 16px', marginBottom: 24,
                  fontSize: 13, color: '#065F46', fontWeight: 500,
                }}>
                  ✅ You set your own rate. Platform adds 15% on top — which the HIRER pays. You always get your full amount.
                </div>

                <div className="grid-2" style={{ gap: 20 }}>
                  <div className="form-group">
                    <label>Your Hourly Rate (₹) <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="number" min={1} placeholder="e.g. 150"
                      value={form.hourlyRate} onChange={e => u('hourlyRate', e.target.value)} />
                    {hirerHourly && (
                      <span style={{ fontSize: 12, color: 'var(--gray-warm)', marginTop: 4 }}>
                        Hirer pays: ₹{hirerHourly}/hr
                      </span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Your Daily Rate (₹) <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="number" min={1} placeholder="e.g. 800"
                      value={form.dailyRate} onChange={e => u('dailyRate', e.target.value)} />
                    {hirerDaily && (
                      <span style={{ fontSize: 12, color: 'var(--gray-warm)', marginTop: 4 }}>
                        Hirer pays: ₹{hirerDaily}/day
                      </span>
                    )}
                  </div>
                </div>

                {/* Earnings preview */}
                {(form.hourlyRate || form.dailyRate) && (
                  <div style={{
                    background: 'linear-gradient(135deg, var(--earth) 0%, var(--earth-3) 100%)',
                    borderRadius: 'var(--r-md)', padding: '24px', color: 'white', marginTop: 8,
                  }}>
                    <div style={{ fontSize: 12, opacity: 0.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.06, marginBottom: 16 }}>
                      Your Estimated Earnings 💰
                    </div>
                    <div className="grid-2" style={{ gap: 16 }}>
                      {[
                        { label: '8 hour day', val: form.hourlyRate ? `₹${(parseFloat(form.hourlyRate) * 8).toFixed(0)}` : '—' },
                        { label: '5 day week', val: form.dailyRate ? `₹${(parseFloat(form.dailyRate) * 5).toFixed(0)}` : '—' },
                        { label: '20 day month', val: form.dailyRate ? `₹${(parseFloat(form.dailyRate) * 20).toFixed(0)}` : '—' },
                        { label: 'Full year', val: form.dailyRate ? `₹${(parseFloat(form.dailyRate) * 240).toFixed(0)}` : '—' },
                      ].map(e => (
                        <div key={e.label}>
                          <div style={{ fontSize: 12, opacity: 0.5, marginBottom: 4 }}>{e.label}</div>
                          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-display)' }}>{e.val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', marginTop: 32,
              paddingTop: 24, borderTop: '1px solid var(--border)',
            }}>
              <button className="btn btn-outline" onClick={back} disabled={step === 0}>← Back</button>
              {step < STEPS.length - 1 ? (
                <button className="btn btn-primary" onClick={next}>Continue →</button>
              ) : (
                <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                      Submitting...
                    </span>
                  ) : '🚀 Submit for Approval'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
