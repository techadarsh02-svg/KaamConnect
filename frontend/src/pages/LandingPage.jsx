import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ChatBot from '../components/ChatBot';

/* ── Animated counter ─────────────────────────────── */
function Counter({ end, suffix='' }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  const done = useRef(false);
  useEffect(()=>{
    const obs = new IntersectionObserver(([e])=>{
      if(e.isIntersecting && !done.current){
        done.current = true;
        let cur=0; const step=end/80;
        const t=setInterval(()=>{ cur+=step; if(cur>=end){setN(end);clearInterval(t);}else setN(Math.floor(cur)); },20);
      }
    },{threshold:0.5});
    if(ref.current) obs.observe(ref.current);
    return()=>obs.disconnect();
  },[end]);
  return <span ref={ref}>{n.toLocaleString('en-IN')}{suffix}</span>;
}

/* ── Scroll-fade component ────────────────────────── */
function FadeIn({ children, delay=0, dir='up' }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(()=>{
    const obs = new IntersectionObserver(([e])=>{ if(e.isIntersecting) setVis(true); },{threshold:0.12});
    if(ref.current) obs.observe(ref.current);
    return()=>obs.disconnect();
  },[]);
  const offsets={up:'translateY(32px)',left:'translateX(-28px)',right:'translateX(28px)'};
  return(
    <div ref={ref} style={{
      opacity:vis?1:0,
      transform:vis?'none':offsets[dir],
      transition:`opacity 0.65s ease ${delay}s,transform 0.65s cubic-bezier(0.4,0,0.2,1) ${delay}s`,
    }}>{children}</div>
  );
}

/* ── All Indian states with Maharashtra=available ─── */
const ALL_STATES = [
  { name:'Maharashtra', available:true,  cities:['Mumbai','Pune','Nashik','Nagpur','Aurangabad','Thane','Kolhapur','Solapur','Nanded','Amravati'] },
  { name:'Delhi',        available:false },
  { name:'Karnataka',    available:false },
  { name:'Tamil Nadu',   available:false },
  { name:'Gujarat',      available:false },
  { name:'Rajasthan',    available:false },
  { name:'Uttar Pradesh',available:false },
  { name:'West Bengal',  available:false },
  { name:'Madhya Pradesh',available:false },
  { name:'Andhra Pradesh',available:false },
  { name:'Telangana',    available:false },
  { name:'Kerala',       available:false },
  { name:'Punjab',       available:false },
  { name:'Haryana',      available:false },
  { name:'Bihar',        available:false },
  { name:'Odisha',       available:false },
  { name:'Jharkhand',    available:false },
  { name:'Assam',        available:false },
  { name:'Chhattisgarh', available:false },
  { name:'Himachal Pradesh',available:false },
  { name:'Uttarakhand',  available:false },
  { name:'Goa',          available:false },
  { name:'Jammu & Kashmir',available:false },
  { name:'Tripura',      available:false },
  { name:'Manipur',      available:false },
  { name:'Meghalaya',    available:false },
  { name:'Nagaland',     available:false },
  { name:'Arunachal Pradesh',available:false },
  { name:'Sikkim',       available:false },
  { name:'Mizoram',      available:false },
];

const PROFESSIONS = [
  { icon:'🔧',name:'Plumber',     hindi:'प्लम्बर',   color:'#3B82F6' },
  { icon:'⚡',name:'Electrician', hindi:'इलेक्ट्रीशियन',color:'#F59E0B' },
  { icon:'🧱',name:'Mason',       hindi:'राजमिस्त्री', color:'#EF4444' },
  { icon:'🧹',name:'Cleaner',     hindi:'सफाईकर्मी',  color:'#10B981' },
  { icon:'🪚',name:'Carpenter',   hindi:'बढ़ई',        color:'#8B5CF6' },
  { icon:'🎨',name:'Painter',     hindi:'पेंटर',       color:'#EC4899' },
];

const WHY_US = [
  {icon:'✅',title:'Verified Workers',   desc:'Every worker is Aadhaar & PAN verified before appearing on the platform.'},
  {icon:'💰',title:'Fair & Transparent', desc:'Workers set their own rates. Platform adds only 15% — shown clearly before booking.'},
  {icon:'🔒',title:'Safe Payments',      desc:'All payments via Razorpay. Your money is protected until work is confirmed.'},
  {icon:'🤖',title:'AI Assistance',      desc:'KaamBot helps workers in Hindi, Marathi & English — even if they cannot read English.'},
  {icon:'⚡',title:'Instant Booking',    desc:'Search, select, and book in under 2 minutes. No phone calls needed.'},
  {icon:'⭐',title:'Rated Workers',       desc:'Real reviews from real hirers. See ratings before you book anyone.'},
];

const TIMELINE = [
  {year:'2023',title:'The Spark',desc:"Our founder spent 3 days finding a plumber in Pune. A skilled plumber nearby had no work that week. This gap shouldn't exist."},
  {year:'Jan 2024',title:'Research',desc:'Interviewed 200 workers and 300 hirers across Maharashtra. Workers needed visibility, hirers needed trust.'},
  {year:'Jun 2024',title:'First Launch',desc:'Launched in Pune with 50 verified workers. 200+ bookings in the first month. Workers reported 40% income increase.'},
  {year:'Dec 2024',title:'Growing India',desc:'Expanded across Maharashtra. Added Hindi, Marathi support and KaamBot to help uneducated workers.'},
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [activeState, setActiveState] = useState(null);
  const [profHover, setProfHover] = useState(null);

  useEffect(()=>{ setTimeout(()=>setHeroLoaded(true),80); },[]);

  /* Smooth scroll to #about section */
  const scrollToAbout = (e) => {
    e.preventDefault();
    const el = document.getElementById('about');
    if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
  };

  return (
    <div style={{ background:'var(--bg)', overflowX:'hidden' }}>
      <Navbar onAboutClick={scrollToAbout} />

      {/* ── HERO ── */}
      <section style={{
        minHeight:'100vh', position:'relative', overflow:'hidden',
        background:'linear-gradient(160deg,var(--earth) 0%,var(--earth-2) 50%,#1A0A00 100%)',
        display:'flex', alignItems:'center',
      }}>
        {/* Decorative circles */}
        {[{s:600,x:-180,y:-180,op:0.06},{s:400,x:'58%',y:'48%',op:0.07},{s:200,x:'80%',y:'8%',op:0.11}].map((c,i)=>(
          <div key={i} style={{ position:'absolute',width:c.s,height:c.s,borderRadius:'50%',border:`1px solid rgba(247,148,29,${c.op})`,left:c.x,top:c.y,pointerEvents:'none' }}/>
        ))}

        {/* Floating particles */}
        {[...Array(8)].map((_,i)=>(
          <div key={i} style={{
            position:'absolute',width:Math.random()*5+3,height:Math.random()*5+3,
            borderRadius:'50%',background:'var(--saffron)',opacity:Math.random()*0.35+0.08,
            left:`${Math.random()*100}%`,top:`${Math.random()*100}%`,
            animation:`float ${3+i*0.6}s ease-in-out ${i*0.4}s infinite`,
          }}/>
        ))}

        <div style={{ maxWidth:1240,margin:'0 auto',padding:'100px 48px 60px',width:'100%',position:'relative',zIndex:1 }}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:56,alignItems:'center' }}>

            {/* Left copy */}
            <div>
              <div style={{
                display:'inline-flex',alignItems:'center',gap:8,
                background:'rgba(247,148,29,0.15)',color:'var(--saffron)',
                padding:'7px 18px',borderRadius:20,fontSize:13,fontWeight:700,
                border:'1px solid rgba(247,148,29,0.3)',marginBottom:28,
                opacity:heroLoaded?1:0,transform:heroLoaded?'none':'translateY(12px)',transition:'all 0.6s ease 0.1s',
              }}>🇮🇳 भारत का अपना Hiring Platform</div>

              <h1 style={{
                fontSize:62,fontWeight:700,lineHeight:1.08,color:'white',marginBottom:22,
                opacity:heroLoaded?1:0,transform:heroLoaded?'none':'translateY(20px)',transition:'all 0.7s ease 0.2s',
              }}>
                Find Skilled<br/>
                <span style={{ background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent' }}>Workers</span><br/>
                Near You
              </h1>

              <p style={{
                fontSize:17,color:'rgba(255,255,255,0.6)',lineHeight:1.75,marginBottom:36,maxWidth:460,
                opacity:heroLoaded?1:0,transform:heroLoaded?'none':'translateY(20px)',transition:'all 0.7s ease 0.3s',
              }}>Verified plumbers, electricians, masons, cleaners & more. Book by the hour or day. Transparent pricing. Safe payments.</p>

              <div style={{ display:'flex',gap:14,flexWrap:'wrap',opacity:heroLoaded?1:0,transform:heroLoaded?'none':'translateY(20px)',transition:'all 0.7s ease 0.4s' }}>
                <button className="btn btn-primary" style={{ fontSize:16,padding:'15px 36px' }} onClick={()=>navigate('/search')}>🔍 Find Workers Now</button>
                <button className="btn btn-ghost"   style={{ fontSize:16,padding:'15px 36px' }} onClick={()=>navigate('/register')}>👷 Register as Worker</button>
              </div>

              <div style={{ display:'flex',gap:28,marginTop:44,opacity:heroLoaded?1:0,transition:'all 0.7s ease 0.5s' }}>
                {[['500+','Workers'],['15+','Cities'],['4.8★','Rating']].map(([v,l])=>(
                  <div key={l}>
                    <div style={{ fontSize:22,fontWeight:700,color:'var(--saffron)',fontFamily:'var(--font-display)' }}>{v}</div>
                    <div style={{ fontSize:12,color:'rgba(255,255,255,0.45)',marginTop:2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: animated card */}
            <div style={{ opacity:heroLoaded?1:0,transform:heroLoaded?'none':'translateY(40px)',transition:'all 0.9s ease 0.4s',position:'relative' }}>
              <div style={{
                background:'rgba(255,255,255,0.07)',backdropFilter:'blur(20px)',
                border:'1px solid rgba(255,255,255,0.12)',borderRadius:'var(--r-lg)',
                padding:28,animation:'float 4s ease-in-out infinite',
              }}>
                <div style={{ fontSize:13,color:'rgba(255,255,255,0.45)',marginBottom:16,fontWeight:600,textTransform:'uppercase',letterSpacing:0.05 }}>Available in Maharashtra</div>
                {PROFESSIONS.slice(0,4).map((p,i)=>(
                  <div key={p.name} style={{ display:'flex',alignItems:'center',gap:14,padding:'11px 0',borderBottom:i<3?'1px solid rgba(255,255,255,0.07)':'none' }}>
                    <div style={{ width:38,height:38,borderRadius:10,fontSize:18,background:`${p.color}20`,display:'flex',alignItems:'center',justifyContent:'center',border:`1px solid ${p.color}30` }}>{p.icon}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ color:'white',fontWeight:600,fontSize:13 }}>{p.name}</div>
                      <div style={{ color:'rgba(255,255,255,0.4)',fontSize:11 }}>{p.hindi}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ color:'var(--saffron)',fontSize:12,fontWeight:700 }}>Available</div>
                      <div style={{ color:'rgba(255,255,255,0.3)',fontSize:10 }}>12+ workers</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Floating badges */}
              <div style={{ position:'absolute',top:-18,right:-18,background:'var(--saffron)',color:'white',borderRadius:'var(--r-sm)',padding:'9px 14px',fontSize:12,fontWeight:700,boxShadow:'0 8px 24px rgba(247,148,29,0.5)',animation:'float 3.5s ease-in-out 0.5s infinite' }}>
                ✅ Verified Workers
              </div>
              {/* FIXED KaamBot badge alignment */}
              <div style={{
                position:'absolute',bottom:-18,left:-18,
                background:'white',borderRadius:'var(--r-sm)',padding:'10px 14px',
                boxShadow:'var(--shadow-xl)',animation:'float 4.5s ease-in-out 1s infinite',
                display:'flex',alignItems:'center',gap:10,
              }}>
                <div style={{
                  width:32,height:32,borderRadius:'50%',flexShrink:0,
                  background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                  display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,
                }}>🤖</div>
                <div style={{ lineHeight:1.3 }}>
                  <div style={{ fontSize:12,fontWeight:700,color:'var(--earth)' }}>KaamBot Active</div>
                  <div style={{ fontSize:10,color:'var(--gray-warm)' }}>Hindi · Marathi · English</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{ background:'var(--saffron)',padding:'24px 48px' }}>
        <div style={{ maxWidth:1100,margin:'0 auto',display:'flex',justifyContent:'space-around',flexWrap:'wrap',gap:20 }}>
          {[{end:500,suffix:'+',label:'Verified Workers'},{end:1200,suffix:'+',label:'Happy Hirers'},{end:10,suffix:'+',label:'Maharashtra Cities'},{end:0,label:'Registration Fee',pre:'₹'}].map(({end,suffix='',label,pre=''})=>(
            <div key={label} style={{ textAlign:'center',color:'white' }}>
              <div style={{ fontSize:30,fontWeight:800,fontFamily:'var(--font-display)' }}>{pre}{end>0?<Counter end={end} suffix={suffix}/>:'₹0'}</div>
              <div style={{ fontSize:12,opacity:0.85,marginTop:2 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROFESSIONS ── */}
      <section style={{ padding:'88px 48px',maxWidth:1240,margin:'0 auto' }}>
        <FadeIn>
          <div className="section-pill">Our Services</div>
          <h2 style={{ fontSize:42,fontWeight:700,marginBottom:8 }}>Browse by Skill</h2>
          <p style={{ color:'var(--gray-warm)',fontSize:16,marginBottom:44 }}>Find the right professional — in your language</p>
        </FadeIn>
        <div className="grid-3" style={{ gap:20 }}>
          {PROFESSIONS.map((p,i)=>(
            <FadeIn key={p.name} delay={i*0.07}>
              <div
                onClick={()=>navigate(`/search?profession=${p.name.toLowerCase()}`)}
                style={{
                  background:'white',borderRadius:'var(--r-md)',padding:28,
                  border:`2px solid ${profHover===p.name?p.color:'var(--border)'}`,
                  cursor:'pointer',transition:'all 0.3s',position:'relative',overflow:'hidden',
                  boxShadow:profHover===p.name?`0 8px 28px ${p.color}30`:'var(--shadow-sm)',
                  transform:profHover===p.name?'translateY(-4px)':'none',
                }}
                onMouseEnter={()=>setProfHover(p.name)}
                onMouseLeave={()=>setProfHover(null)}
              >
                <div style={{ position:'absolute',top:0,right:0,width:72,height:72,background:`${p.color}08`,borderRadius:'0 0 0 100%' }}/>
                <div style={{ width:52,height:52,borderRadius:14,fontSize:26,background:`${p.color}15`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16,border:`1px solid ${p.color}25` }}>{p.icon}</div>
                <h3 style={{ fontSize:18,fontWeight:700,marginBottom:3,color:'var(--earth)' }}>{p.name}</h3>
                <div style={{ fontSize:13,color:'var(--gray-warm)' }}>{p.hindi}</div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ background:'linear-gradient(160deg,var(--earth) 0%,var(--earth-3) 100%)',padding:'88px 48px' }}>
        <div style={{ maxWidth:1100,margin:'0 auto',textAlign:'center' }}>
          <FadeIn>
            <div className="section-pill" style={{ background:'rgba(247,148,29,0.2)',color:'var(--saffron-light)',border:'1px solid rgba(247,148,29,0.3)' }}>Simple Process</div>
            <h2 style={{ fontSize:42,fontWeight:700,color:'white',marginBottom:8 }}>How It Works</h2>
            <p style={{ color:'rgba(255,255,255,0.45)',marginBottom:60,fontSize:16 }}>Get help in 3 steps</p>
          </FadeIn>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:0,position:'relative' }}>
            <div style={{ position:'absolute',top:38,left:'17%',right:'17%',height:2,background:'linear-gradient(90deg,var(--saffron),transparent 50%,var(--saffron))',opacity:0.25 }}/>
            {[
              {n:'01',icon:'🔍',title:'Search',desc:'Browse verified workers by skill and city. Filter by rate, rating, availability.'},
              {n:'02',icon:'📅',title:'Book',desc:'Choose hourly or daily. Pick your dates and describe the work needed.'},
              {n:'03',icon:'💳',title:'Pay & Done',desc:'Pay securely via Razorpay. Worker arrives. Job done. Leave a review.'},
            ].map((s,i)=>(
              <FadeIn key={s.n} delay={i*0.15}>
                <div style={{ textAlign:'center',padding:'0 24px' }}>
                  <div style={{ width:80,height:80,borderRadius:'50%',margin:'0 auto 24px',background:'rgba(247,148,29,0.12)',border:'2px solid rgba(247,148,29,0.3)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,position:'relative' }}>
                    {s.icon}
                    <div style={{ position:'absolute',top:-8,right:-8,background:'var(--saffron)',color:'white',width:26,height:26,borderRadius:'50%',fontSize:11,fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center' }}>{s.n}</div>
                  </div>
                  <h3 style={{ fontSize:20,fontWeight:700,color:'white',marginBottom:10 }}>{s.title}</h3>
                  <p style={{ fontSize:14,color:'rgba(255,255,255,0.45)',lineHeight:1.7 }}>{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY US ── */}
      <section style={{ padding:'88px 48px',background:'var(--sand)' }}>
        <div style={{ maxWidth:1240,margin:'0 auto' }}>
          <FadeIn>
            <div className="section-pill">Why KaamConnect</div>
            <h2 style={{ fontSize:42,fontWeight:700,marginBottom:8 }}>Built on Trust & Fairness</h2>
            <p style={{ color:'var(--gray-warm)',fontSize:16,marginBottom:52 }}>Every feature was built with the worker in mind</p>
          </FadeIn>
          <div className="grid-3" style={{ gap:20 }}>
            {WHY_US.map((w,i)=>(
              <FadeIn key={w.title} delay={i*0.07}>
                <div className="card" style={{ display:'flex',gap:16,alignItems:'flex-start' }}>
                  <div style={{ width:48,height:48,borderRadius:12,flexShrink:0,background:'var(--saffron-pale)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,border:'1px solid rgba(247,148,29,0.2)' }}>{w.icon}</div>
                  <div>
                    <h4 style={{ fontSize:16,fontWeight:700,marginBottom:6 }}>{w.title}</h4>
                    <p style={{ fontSize:14,color:'var(--gray-warm)',lineHeight:1.65 }}>{w.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATES COVERAGE ── */}
      <section style={{ padding:'88px 48px',background:'white' }}>
        <div style={{ maxWidth:1240,margin:'0 auto' }}>
          <FadeIn>
            <div className="section-pill">Coverage</div>
            <h2 style={{ fontSize:42,fontWeight:700,marginBottom:8 }}>Where We Operate</h2>
            <p style={{ color:'var(--gray-warm)',fontSize:16,marginBottom:48 }}>Currently live in Maharashtra — expanding to all states soon!</p>
          </FadeIn>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:12 }}>
            {ALL_STATES.map(state=>(
              <div
                key={state.name}
                onMouseEnter={()=>setActiveState(state.name)}
                onMouseLeave={()=>setActiveState(null)}
                style={{
                  padding:'12px 14px',borderRadius:'var(--r-sm)',
                  border:`2px solid ${state.available?'var(--saffron)':'var(--border)'}`,
                  background: state.available
                    ? activeState===state.name?'var(--saffron)':'var(--saffron-pale)'
                    : 'var(--bg)',
                  transition:'all 0.2s',cursor:state.available?'pointer':'default',
                  position:'relative',
                }}
              >
                <div style={{ display:'flex',alignItems:'center',gap:6,marginBottom:state.available&&activeState===state.name?6:0 }}>
                  <span style={{ fontSize:14 }}>{state.available?'🟢':'⚫'}</span>
                  <span style={{
                    fontSize:12,fontWeight:700,
                    color:state.available
                      ? activeState===state.name?'white':'var(--saffron-dark)'
                      : 'var(--gray-light)',
                  }}>{state.name}</span>
                </div>
                {state.available && (
                  <div style={{ fontSize:10,color:activeState===state.name?'rgba(255,255,255,0.85)':'var(--saffron-dark)',fontWeight:500 }}>
                    {activeState===state.name
                      ? state.cities?.slice(0,3).join(' · ') + (state.cities?.length>3?'…':'')
                      : '✅ Live'}
                  </div>
                )}
                {!state.available && (
                  <div style={{ fontSize:10,color:'var(--gray-light)',fontWeight:500 }}>Coming Soon</div>
                )}
              </div>
            ))}
          </div>
          <div style={{ marginTop:24,display:'flex',alignItems:'center',gap:16,fontSize:13,color:'var(--gray-warm)' }}>
            <span>🟢 Currently Available</span><span>⚫ Coming Soon</span>
          </div>
        </div>
      </section>

      {/* ── KAAMBOT PROMO ── */}
      <section style={{ background:'linear-gradient(135deg,var(--saffron) 0%,var(--saffron-dark) 100%)',padding:'80px 48px',overflow:'hidden',position:'relative' }}>
        <div style={{ position:'absolute',right:-100,top:-100,width:400,height:400,borderRadius:'50%',background:'rgba(255,255,255,0.07)' }}/>
        <div style={{ maxWidth:1100,margin:'0 auto',display:'grid',gridTemplateColumns:'1fr 360px',gap:48,alignItems:'center' }}>
          <FadeIn dir="left">
            <div style={{ color:'white' }}>
              <div style={{ display:'inline-block',background:'rgba(255,255,255,0.2)',borderRadius:20,padding:'5px 14px',fontSize:12,fontWeight:700,marginBottom:20,border:'1px solid rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:0.06 }}>🤖 AI Powered</div>
              <h2 style={{ fontSize:38,fontWeight:700,lineHeight:1.2,marginBottom:14 }}>KaamBot — Your 24/7 Multilingual Helper</h2>
              <p style={{ fontSize:15,opacity:0.9,lineHeight:1.75,marginBottom:24,maxWidth:480 }}>
                KaamBot speaks <strong>Hindi, Marathi & English</strong> and guides every worker step-by-step. Even supports <strong>🎤 voice commands</strong> — just speak and it understands!
              </p>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
                {['🗣️ Hindi · Marathi · English','🎤 Voice commands supported','📋 Step-by-step guidance','⏰ Available 24/7','👷 Helps uneducated workers','🔒 Safe & private chat'].map(f=>(
                  <div key={f} style={{ fontSize:13,opacity:0.95,display:'flex',alignItems:'center',gap:6 }}>{f}</div>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn dir="right" delay={0.15}>
            <div style={{ background:'white',borderRadius:'var(--r-lg)',boxShadow:'0 24px 64px rgba(26,18,9,0.25)',overflow:'hidden' }}>
              <div style={{ background:'var(--earth)',padding:'13px 16px',display:'flex',alignItems:'center',gap:10 }}>
                <div style={{ width:36,height:36,borderRadius:'50%',background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18 }}>🤖</div>
                <div>
                  <div style={{ color:'white',fontWeight:700,fontSize:13 }}>KaamBot</div>
                  <div style={{ color:'rgba(255,255,255,0.45)',fontSize:10 }}>● Online · हिंदी · मराठी · English · 🎤</div>
                </div>
              </div>
              <div style={{ padding:14,display:'flex',flexDirection:'column',gap:10,background:'var(--bg)' }}>
                {[
                  {from:'bot',text:'नमस्ते! 🙏 क्या आप काम ढूंढ रहे हैं या देना चाहते हैं?'},
                  {from:'user',text:'Mujhe register karna hai, main electrician hoon'},
                  {from:'bot',text:'बिल्कुल! पहले Register click करें → "Worker" चुनें। मैं हर step में help करूंगा! 💪'},
                  {from:'user',text:'[🎤 Voice]: Documents kaunse chahiye?'},
                  {from:'bot',text:'Aadhaar card aur PAN card ki photo zaroori hai. Dono upload karne honge. 📄'},
                ].map((m,i)=>(
                  <div key={i} style={{ display:'flex',justifyContent:m.from==='user'?'flex-end':'flex-start' }}>
                    <div style={{ padding:'8px 12px',borderRadius:m.from==='user'?'14px 14px 4px 14px':'14px 14px 14px 4px',background:m.from==='user'?'var(--saffron)':'white',color:m.from==='user'?'white':'var(--earth)',fontSize:12,maxWidth:'82%',lineHeight:1.5,fontFamily:"'Poppins','Noto Sans Devanagari',sans-serif",boxShadow:'0 1px 4px rgba(0,0,0,0.06)',border:m.from==='bot'?'1px solid var(--border)':'none' }}>{m.text}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding:'10px 14px',background:'white',borderTop:'1px solid var(--border)',textAlign:'center',fontSize:11,color:'var(--gray-warm)',fontWeight:500 }}>
                👆 Click the 🤖 button at bottom-right to chat!
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── ABOUT SECTION ── */}
      <section id="about" style={{ padding:'96px 48px',background:'white',scrollMarginTop:68 }}>
        <div style={{ maxWidth:1240,margin:'0 auto' }}>

          {/* Header */}
          <FadeIn>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:64,alignItems:'center',marginBottom:72 }}>
              <div>
                <div className="section-pill">Our Story</div>
                <h2 style={{ fontSize:46,fontWeight:700,lineHeight:1.1,marginBottom:18 }}>
                  Connecting India's<br/>
                  <span style={{ color:'var(--saffron)' }}>Skilled Workforce</span><br/>
                  to Opportunity
                </h2>
                <p style={{ fontSize:15,color:'var(--gray-warm)',lineHeight:1.8,marginBottom:14 }}>
                  India has millions of skilled workers who struggle to find consistent work because they lack a digital presence. Meanwhile, homes and businesses waste hours looking for reliable help.
                </p>
                <p style={{ fontSize:15,color:'var(--gray-warm)',lineHeight:1.8,marginBottom:28 }}>
                  KaamConnect bridges this gap. We verify every worker, let them set fair rates, and give hirers a simple way to book. No middlemen. Complete transparency.
                </p>
                <div style={{ display:'flex',gap:14 }}>
                  <button className="btn btn-primary" onClick={()=>navigate('/register')}>Join as Worker →</button>
                  <button className="btn btn-outline" onClick={()=>navigate('/search')}>Find Workers</button>
                </div>
              </div>

              <div style={{ background:'linear-gradient(160deg,var(--earth) 0%,var(--earth-3) 100%)',borderRadius:'var(--r-xl)',padding:36,color:'white' }}>
                <div style={{ fontSize:12,fontWeight:700,textTransform:'uppercase',letterSpacing:0.08,color:'rgba(255,255,255,0.35)',marginBottom:24 }}>Our Impact Numbers</div>
                {[['500+','Skilled workers onboarded'],['1,200+','Successful bookings'],['10+','Cities in Maharashtra'],['₹50L+','Earned by workers'],['4.8 ★','Average rating'],['< 24hrs','Profile approval time']].map(([val,label])=>(
                  <div key={label} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'13px 0',borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
                    <span style={{ fontSize:13,color:'rgba(255,255,255,0.5)' }}>{label}</span>
                    <span style={{ fontSize:18,fontWeight:800,color:'var(--saffron)',fontFamily:'var(--font-display)' }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Mission / Vision / Values */}
          <FadeIn>
            <div className="grid-3" style={{ gap:24,marginBottom:72 }}>
              {[
                {icon:'🎯',title:'Mission',desc:"To connect India's skilled workforce with people who need them — digitally, safely, and fairly."},
                {icon:'🌟',title:'Vision',desc:'A future where every skilled worker has equal access to opportunities, regardless of education or background.'},
                {icon:'🤝',title:'Values',desc:'Trust, transparency, and dignity for every worker. Full pay always goes to the person who does the work.'},
              ].map(t=>(
                <div key={t.title} style={{ padding:30,borderRadius:'var(--r-lg)',border:'2px solid var(--border)',background:'var(--bg)',transition:'all 0.3s',cursor:'default' }}
                  onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--saffron)';e.currentTarget.style.background='var(--saffron-pale)';e.currentTarget.style.transform='translateY(-4px)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.background='var(--bg)';e.currentTarget.style.transform='none'; }}>
                  <div style={{ fontSize:38,marginBottom:14 }}>{t.icon}</div>
                  <h3 style={{ fontSize:20,fontWeight:700,marginBottom:8 }}>{t.title}</h3>
                  <p style={{ fontSize:14,color:'var(--gray-warm)',lineHeight:1.7 }}>{t.desc}</p>
                </div>
              ))}
            </div>
          </FadeIn>

          {/* Timeline — "Our Story" section linked from nav */}
          <FadeIn>
            <h3 style={{ fontSize:34,fontWeight:700,marginBottom:6 }}>Our Journey</h3>
            <p style={{ color:'var(--gray-warm)',marginBottom:44,fontSize:15 }}>From one frustrated hirer to thousands of empowered workers</p>
          </FadeIn>
          <div style={{ position:'relative',paddingLeft:40 }}>
            <div style={{ position:'absolute',left:12,top:8,bottom:8,width:3,background:'linear-gradient(to bottom,var(--saffron),var(--saffron-pale))',borderRadius:2 }}/>
            {TIMELINE.map((item,i)=>(
              <FadeIn key={i} delay={i*0.1}>
                <div style={{ position:'relative',paddingBottom:36,paddingLeft:28 }}>
                  <div style={{ position:'absolute',left:-32,top:5,width:18,height:18,borderRadius:'50%',background:'var(--saffron)',border:'4px solid white',boxShadow:'0 0 0 2px var(--saffron)' }}/>
                  <div style={{ fontSize:12,color:'var(--saffron)',fontWeight:700,marginBottom:4,textTransform:'uppercase',letterSpacing:0.05 }}>{item.year}</div>
                  <h4 style={{ fontSize:18,fontWeight:700,marginBottom:7 }}>{item.title}</h4>
                  <p style={{ fontSize:14,color:'var(--gray-warm)',lineHeight:1.7,maxWidth:600 }}>{item.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Pledge */}
          <FadeIn delay={0.1}>
            <div style={{ background:'linear-gradient(135deg,var(--earth) 0%,var(--earth-3) 100%)',borderRadius:'var(--r-xl)',padding:'44px 48px',marginTop:24,display:'flex',gap:32,alignItems:'center',flexWrap:'wrap' }}>
              <div style={{ fontSize:60,animation:'float 3s ease-in-out infinite',flexShrink:0 }}>🤝</div>
              <div style={{ flex:1,minWidth:240 }}>
                <h3 style={{ fontSize:26,fontWeight:700,color:'white',marginBottom:8 }}>Our Pledge to Every Worker</h3>
                <p style={{ color:'rgba(255,255,255,0.55)',lineHeight:1.75,fontSize:14,maxWidth:520 }}>
                  We will NEVER take money from a worker's earnings. The 15% platform fee is always paid by the hirer. Workers receive their full set rate — every single time.
                </p>
              </div>
              <button className="btn btn-primary" style={{ fontSize:15,padding:'14px 28px',flexShrink:0 }} onClick={()=>navigate('/register')}>
                Join as Worker →
              </button>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding:'88px 48px',textAlign:'center',background:'var(--sand)' }}>
        <FadeIn>
          <h2 style={{ fontSize:46,fontWeight:700,marginBottom:14 }}>Ready to Get Started?</h2>
          <p style={{ color:'var(--gray-warm)',marginBottom:36,fontSize:17 }}>Join India's fastest-growing skilled labor platform</p>
          <div style={{ display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap' }}>
            <button className="btn btn-primary" style={{ fontSize:16,padding:'15px 36px' }} onClick={()=>navigate('/search')}>🔍 Hire Now</button>
            <button className="btn btn-dark"    style={{ fontSize:16,padding:'15px 36px' }} onClick={()=>navigate('/register')}>👷 Register as Worker</button>
          </div>
        </FadeIn>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background:'var(--earth)',color:'rgba(255,255,255,0.4)',padding:'52px 48px 24px' }}>
        <div style={{ maxWidth:1240,margin:'0 auto' }}>
          <div style={{ display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr',gap:44,marginBottom:44 }}>
            <div>
              <div style={{ fontFamily:'var(--font-display)',fontSize:24,fontWeight:700,color:'white',marginBottom:12 }}>⚒️ Kaam<span style={{ color:'var(--saffron)' }}>Connect</span></div>
              <p style={{ lineHeight:1.75,maxWidth:280,fontSize:13 }}>India's trusted platform for hiring skilled labor. Verified workers. Fair pricing. Instant booking.</p>
              <div style={{ marginTop:16,display:'flex',gap:6,flexWrap:'wrap' }}>
                {['🇮🇳 Hindi','🟠 Marathi','🇬🇧 English','🎤 Voice'].map(l=>(
                  <span key={l} style={{ fontSize:10,padding:'3px 9px',borderRadius:12,background:'rgba(247,148,29,0.15)',color:'var(--saffron)',border:'1px solid rgba(247,148,29,0.25)' }}>{l}</span>
                ))}
              </div>
            </div>
            {[
              ['Platform',['Find Workers','Register as Worker','How It Works','Pricing']],
              ['Skills',['Plumber','Electrician','Mason','Cleaner','Carpenter']],
              ['Company',['About Us','Contact','Privacy Policy','Terms']],
            ].map(([heading,links])=>(
              <div key={heading}>
                <div style={{ color:'white',fontWeight:700,marginBottom:16,fontSize:14 }}>{heading}</div>
                {links.map(l=>(
                  <div key={l} style={{ marginBottom:9 }}>
                    <a
                      href={l==='About Us'?'#about':'#'}
                      onClick={l==='About Us'?scrollToAbout:undefined}
                      style={{ color:'rgba(255,255,255,0.38)',textDecoration:'none',fontSize:13,transition:'color 0.2s' }}
                      onMouseEnter={e=>e.target.style.color='var(--saffron)'}
                      onMouseLeave={e=>e.target.style.color='rgba(255,255,255,0.38)'}
                    >{l}</a>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.07)',paddingTop:22,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:12,fontSize:12 }}>
            <span>© 2024 KaamConnect. Built for India's skilled workforce.</span>
            <span>Made with ❤️ in India 🇮🇳</span>
          </div>
        </div>
      </footer>

      <ChatBot />
    </div>
  );
}
