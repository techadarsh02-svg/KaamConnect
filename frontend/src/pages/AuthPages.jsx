import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

function AuthLayout({ children, title, subtitle, image }) {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {/* Left decorative panel */}
      <div style={{
        background: 'linear-gradient(160deg, var(--earth) 0%, var(--earth-3) 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: 48, position: 'relative', overflow: 'hidden',
      }}>
        {/* Circles */}
        {[300, 500, 700].map((s, i) => (
          <div key={i} style={{
            position: 'absolute', width: s, height: s, borderRadius: '50%',
            border: `1px solid rgba(247,148,29,${0.08 - i * 0.02})`,
            left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
          }} />
        ))}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'white', marginBottom: 8 }}>
              ⚒️ Kaam<span style={{ color: 'var(--saffron)' }}>Connect</span>
            </div>
          </Link>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, marginBottom: 56 }}>
            India's Skilled Labor Platform
          </p>

          {/* Big icon */}
          <div style={{
            width: 140, height: 140, borderRadius: '50%', margin: '0 auto 32px',
            background: 'rgba(247,148,29,0.12)', border: '2px solid rgba(247,148,29,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 64, animation: 'float 3s ease-in-out infinite',
          }}>{image}</div>

          <h2 style={{ fontSize: 28, fontWeight: 700, color: 'white', marginBottom: 12 }}>{title}</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, maxWidth: 300 }}>{subtitle}</p>

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' }}>
            {['🔒 Secure', '✅ Verified', '🇮🇳 Made in India'].map(b => (
              <div key={b} style={{
                padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                background: 'rgba(247,148,29,0.15)', color: 'var(--saffron)',
                border: '1px solid rgba(247,148,29,0.3)',
              }}>{b}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 48, background: 'var(--bg)',
      }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ── INPUT FIELD COMPONENT ── */
function Field({ label, type = 'text', placeholder, value, onChange, icon, required, min, maxLength }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="form-group">
      <label>{label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}</label>
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{
            position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
            fontSize: 16, pointerEvents: 'none', opacity: 0.5,
          }}>{icon}</span>
        )}
        <input
          type={type} placeholder={placeholder} value={value}
          onChange={onChange} required={required} minLength={min} maxLength={maxLength}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{
            paddingLeft: icon ? 42 : 16,
            border: `2px solid ${focused ? 'var(--saffron)' : 'var(--border)'}`,
            boxShadow: focused ? '0 0 0 3px rgba(247,148,29,0.15)' : 'none',
            borderRadius: 'var(--r-sm)', padding: `13px 16px 13px ${icon ? '42px' : '16px'}`,
            fontSize: 15, width: '100%', background: 'white',
            fontFamily: 'var(--font-body)', outline: 'none', transition: 'all 0.2s',
            color: 'var(--earth)',
          }}
        />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   LOGIN PAGE
══════════════════════════════════════════ */
export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data.data);
      toast.success(`Welcome back, ${res.data.data.user.fullName.split(' ')[0]}! 🙏`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout
      image="👋"
      title="Welcome Back!"
      subtitle="Sign in to continue hiring or finding work on KaamConnect"
    >
      <div style={{ animation: 'fadeInUp 0.5s ease' }}>
        <h2 style={{ fontSize: 30, fontWeight: 700, marginBottom: 6, color: 'var(--earth)' }}>Sign In</h2>
        <p style={{ color: 'var(--gray-warm)', marginBottom: 32, fontSize: 15 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--saffron)', fontWeight: 700, textDecoration: 'none' }}>
            Create one free →
          </Link>
        </p>

        <form onSubmit={handleSubmit}>
          <Field label="Email Address" type="email" placeholder="you@example.com"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            icon="📧" required />

          <div className="form-group">
            <label>Password <span style={{ color: 'var(--danger)' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, opacity: 0.5 }}>🔒</span>
              <input
                type={showPass ? 'text' : 'password'} placeholder="Your password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required
                style={{
                  width: '100%', padding: '13px 44px', border: '2px solid var(--border)',
                  borderRadius: 'var(--r-sm)', fontSize: 15, fontFamily: 'var(--font-body)',
                  outline: 'none', background: 'white', color: 'var(--earth)',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--saffron)'; e.target.style.boxShadow = '0 0 0 3px rgba(247,148,29,0.15)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
              <button type="button" onClick={() => setShowPass(s => !s)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, opacity: 0.5,
              }}>{showPass ? '🙈' : '👁️'}</button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16, marginTop: 8 }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Signing in...
              </span>
            ) : '🚀 Sign In'}
          </button>
        </form>

        {/* Demo accounts */}
        <div style={{ marginTop: 28, padding: 16, background: 'var(--saffron-pale)', borderRadius: 'var(--r-sm)', border: '1px solid rgba(247,148,29,0.2)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron-dark)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.05 }}>Demo Accounts</div>
          {[
            { role: 'Admin', email: 'admin@kaamconnect.com', pass: 'admin123' },
            { role: 'Hirer', email: 'hirer@test.com', pass: 'test123' },
            { role: 'Worker', email: 'worker@test.com', pass: 'test123' },
          ].map(d => (
            <div key={d.role} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: 'var(--gray-warm)' }}><strong>{d.role}:</strong> {d.email}</span>
              <button onClick={() => setForm({ email: d.email, password: d.pass })} style={{
                fontSize: 11, padding: '2px 8px', borderRadius: 6, border: '1px solid var(--saffron)',
                background: 'transparent', color: 'var(--saffron)', cursor: 'pointer', fontWeight: 600,
              }}>Use</button>
            </div>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}

/* ══════════════════════════════════════════
   REGISTER PAGE
══════════════════════════════════════════ */
export function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', role: 'hirer', preferredLanguage: 'hindi' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const u = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (form.phone.length < 10) { toast.error('Enter a valid 10-digit phone number'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      login(res.data.data);
      toast.success('Account created! Welcome to KaamConnect 🎉');
      if (form.role === 'labor') navigate('/labor/setup');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout
      image="🎉"
      title="Join KaamConnect"
      subtitle="Register free as a hirer or skilled worker. Start in under 2 minutes."
    >
      <div style={{ animation: 'fadeInUp 0.5s ease' }}>
        <h2 style={{ fontSize: 30, fontWeight: 700, marginBottom: 6 }}>Create Account</h2>
        <p style={{ color: 'var(--gray-warm)', marginBottom: 28, fontSize: 15 }}>
          Already have one?{' '}
          <Link to="/login" style={{ color: 'var(--saffron)', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
        </p>

        <form onSubmit={handleSubmit}>
          {/* Role selector */}
          <div className="form-group">
            <label>I am a... <span style={{ color: 'var(--danger)' }}>*</span></label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { val: 'hirer', emoji: '🏠', label: 'Hirer', desc: 'I want to hire workers' },
                { val: 'labor', emoji: '👷', label: 'Worker / Kaamgar', desc: 'I want to find work' },
              ].map(r => (
                <div key={r.val} onClick={() => u('role', r.val)} style={{
                  padding: 16, border: `2px solid ${form.role === r.val ? 'var(--saffron)' : 'var(--border)'}`,
                  borderRadius: 'var(--r-sm)', cursor: 'pointer',
                  background: form.role === r.val ? 'var(--saffron-pale)' : 'white',
                  transition: 'all 0.2s', textAlign: 'center',
                }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>{r.emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: form.role === r.val ? 'var(--saffron-dark)' : 'var(--earth)' }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--gray-warm)', marginTop: 2 }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <Field label="Full Name" placeholder="Rajesh Kumar" value={form.fullName}
            onChange={e => u('fullName', e.target.value)} icon="👤" required />

          <div className="grid-2" style={{ gap: 12 }}>
            <Field label="Email" type="email" placeholder="you@example.com" value={form.email}
              onChange={e => u('email', e.target.value)} icon="📧" required />
            <Field label="Phone" type="tel" placeholder="9876543210" value={form.phone}
              onChange={e => u('phone', e.target.value.replace(/\D/g, ''))} icon="📱" required maxLength={10} />
          </div>

          <Field label="Password" type="password" placeholder="Minimum 6 characters" value={form.password}
            onChange={e => u('password', e.target.value)} icon="🔒" required min={6} />

          {/* Language preference */}
          <div className="form-group">
            <label>Preferred Language</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { val: 'hindi', label: '🇮🇳 हिंदी' },
                { val: 'marathi', label: '🟠 मराठी' },
                { val: 'english', label: '🇬🇧 English' },
              ].map(l => (
                <button key={l.val} type="button" onClick={() => u('preferredLanguage', l.val)} style={{
                  flex: 1, padding: '9px 4px', border: `2px solid ${form.preferredLanguage === l.val ? 'var(--saffron)' : 'var(--border)'}`,
                  borderRadius: 'var(--r-sm)', cursor: 'pointer',
                  background: form.preferredLanguage === l.val ? 'var(--saffron-pale)' : 'white',
                  fontSize: 12, fontWeight: 600, color: form.preferredLanguage === l.val ? 'var(--saffron-dark)' : 'var(--gray-warm)',
                  transition: 'all 0.2s', fontFamily: 'var(--font-hindi)',
                }}>{l.label}</button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16, marginTop: 4 }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Creating account...
              </span>
            ) : '🚀 Create Free Account'}
          </button>

          <p style={{ fontSize: 12, color: 'var(--gray-light)', textAlign: 'center', marginTop: 14, lineHeight: 1.6 }}>
            By registering, you agree to our Terms of Service & Privacy Policy
          </p>
        </form>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
