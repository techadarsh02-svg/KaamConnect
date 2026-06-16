import { useState, useRef, useEffect, useCallback } from 'react';

/* ── System prompt ───────────────────────────────────── */
const SYSTEM_PROMPT = `You are KaamBot, the helpful AI assistant for KaamConnect — India's platform for hiring skilled workers.

LANGUAGE DETECTION & RESPONSE RULES (CRITICAL):
- Detect what language the user wrote in
- If user writes in Hindi (हिंदी) or Devanagari script → ALWAYS reply fully in Hindi
- If user writes in Marathi (मराठी) → ALWAYS reply fully in Marathi
- If user writes in English → reply in simple, clear English
- If user writes in Hinglish (mixed Hindi+English) → reply in Hinglish
- NEVER mix languages in one reply unless the user does

TONE: Warm, patient, encouraging. Many users are uneducated workers — use very simple words. Use "Aap" in Hindi/Marathi, not "Tum".

PLATFORM KNOWLEDGE:
Platform: KaamConnect — hire/find plumbers, electricians, masons, carpenters, cleaners, painters, welders, drivers
Workers register FREE. Aadhaar + PAN required. Admin approves in 24 hours.
Workers set their OWN rates. Platform adds 15% fee — workers always get their full set rate.
Hirers search by skill and city, book hourly or daily, pay via Razorpay (safe online payment).

WORKER REGISTRATION (step by step):
1. Register button dabao → "Worker / Kaamgar" chunao
2. Naam, phone, email, password bharo
3. Dashboard mein jao → "Setup Profile" click karo  
4. Apna address aur sheher bharo
5. Aadhaar card ki photo upload karo
6. PAN card ki photo upload karo
7. Apna skill chunao (plumber/electrician etc)
8. Apni hourly aur daily rate set karo
9. Submit karo → 24 ghante mein approve hoga

HOW TO HIRE:
1. "Find Workers" page par jao
2. Skill aur sheher se search karo
3. Worker ka profile dekho
4. Hourly ya daily booking chunao
5. Date aur address bharo
6. Confirm karo → online pay karo

RATES: Agar worker ₹500/day set karta hai → hirer ₹575 deta hai (₹75 platform fee). Worker ko pura ₹500 milta hai.

COMMON QUESTIONS:
- Documents: Aadhaar aur PAN dono zaroori hain
- Approval: 24 ghante mein hota hai
- Payment: Razorpay se safe online payment
- Availability: Dashboard se on/off kar sakte ho

Keep answers SHORT — 3-5 sentences max. Use numbered steps when explaining a process.`;

/* ── Quick question buttons ──────────────────────────── */
const QUICK = [
  { label: 'रजिस्टर कैसे करें?', text: 'Main KaamConnect par worker ke roop mein register karna chahta hoon. Step by step batao.' },
  { label: 'काम कैसे ढूंढें?',   text: 'Mujhe kaam kaise milega? Main electrician hoon.' },
  { label: 'नोंदणी कशी करावी?',  text: 'मला KaamConnect वर worker म्हणून नोंदणी करायची आहे. कृपया मदत करा.' },
  { label: 'How to hire?',        text: 'How do I find and hire a plumber in my city?' },
  { label: 'Documents?',          text: 'Which documents do I need to register as a worker?' },
  { label: 'पैसे कब मिलेंगे?',   text: 'Kaam karne ke baad paise kab aur kaise milenge mujhe?' },
];

/* ── Typing indicator ────────────────────────────────── */
function Dots() {
  return (
    <div style={{ display:'flex',gap:4,padding:'2px 0',alignItems:'center' }}>
      {[0,0.2,0.4].map((d,i)=>(
        <span key={i} style={{
          width:8,height:8,borderRadius:'50%',background:'var(--saffron)',display:'inline-block',
          animation:`kbDot 1.2s ease-in-out ${d}s infinite`,
        }}/>
      ))}
      <style>{`@keyframes kbDot{0%,100%{transform:translateY(0);opacity:.35}50%{transform:translateY(-6px);opacity:1}}`}</style>
    </div>
  );
}

/* ── Main ChatBot component ──────────────────────────── */
export default function ChatBot() {
  const [open,       setOpen]       = useState(false);
  const [minimized,  setMinimized]  = useState(false);
  const [messages,   setMessages]   = useState([{
    role:'assistant',
    content:'नमस्ते! 🙏 मैं KaamBot हूं — KaamConnect का AI सहायक!\n\nक्या आप **काम ढूंढ रहे हैं** या किसी को **काम पर रखना** चाहते हैं?\n\n(Are you looking for work, or do you want to hire someone?)',
  }]);
  const [input,      setInput]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [showQuick,  setShowQuick]  = useState(true);
  const [listening,  setListening]  = useState(false);
  const [voiceSupport, setVoiceSupport] = useState(false);

  /* Drag state */
  const [pos,      setPos]      = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart  = useRef(null);
  const isDragMove = useRef(false);

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const recognitionRef = useRef(null);

  /* Check voice support */
  useEffect(()=>{
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupport(!!SR);
  },[]);

  /* Auto-scroll */
  useEffect(()=>{
    if(open && !minimized) setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:'smooth'}),60);
  },[messages, open, minimized]);

  /* Focus input on open */
  useEffect(()=>{
    if(open && !minimized) setTimeout(()=>inputRef.current?.focus(),200);
  },[open, minimized]);

  /* ── Voice recognition ─────────────────────────────── */
  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR) { toast && toast.error('Voice not supported in this browser'); return; }

    const rec = new SR();
    rec.lang = 'hi-IN'; // supports Hindi + English + Marathi
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onstart  = () => setListening(true);
    rec.onend    = () => setListening(false);
    rec.onerror  = () => setListening(false);
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setTimeout(()=>sendMessage(transcript), 300);
    };
    rec.start();
  };

  const stopVoice = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  /* ── Drag handlers ──────────────────────────────────── */
  const onMouseDown = useCallback((e)=>{
    if(e.button!==0) return;
    isDragMove.current = false;
    dragStart.current = { sx: e.clientX - pos.x, sy: e.clientY - pos.y };
    setDragging(true);
    e.preventDefault();
  },[pos]);

  useEffect(()=>{
    if(!dragging) return;
    const onMove = (e)=>{
      isDragMove.current = true;
      const dx = e.clientX - dragStart.current.sx;
      const dy = e.clientY - dragStart.current.sy;
      setPos({
        x: Math.min(0, Math.max(-(window.innerWidth-80), dx)),
        y: Math.min(0, Math.max(-(window.innerHeight-80), dy)),
      });
    };
    const onUp = ()=>setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
    return ()=>{ window.removeEventListener('mousemove',onMove); window.removeEventListener('mouseup',onUp); };
  },[dragging]);

  const onTouchStart = useCallback((e)=>{
    isDragMove.current = false;
    const t = e.touches[0];
    dragStart.current = { sx: t.clientX - pos.x, sy: t.clientY - pos.y };
    setDragging(true);
  },[pos]);

  useEffect(()=>{
    if(!dragging) return;
    const onMove = (e)=>{
      isDragMove.current = true;
      const t = e.touches[0];
      setPos({
        x: Math.min(0, Math.max(-(window.innerWidth-80),  t.clientX - dragStart.current.sx)),
        y: Math.min(0, Math.max(-(window.innerHeight-80), t.clientY - dragStart.current.sy)),
      });
    };
    const onUp = ()=>setDragging(false);
    window.addEventListener('touchmove', onMove, {passive:false});
    window.addEventListener('touchend',  onUp);
    return ()=>{ window.removeEventListener('touchmove',onMove); window.removeEventListener('touchend',onUp); };
  },[dragging]);

  /* ── Send message ──────────────────────────────────── */
  const sendMessage = async (overrideText) => {
    const msg = (overrideText ?? input).trim();
    if(!msg || loading) return;
    setInput('');
    setShowQuick(false);

    const updated = [...messages, { role:'user', content:msg }];
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages',{
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens: 800,
          system: SYSTEM_PROMPT,
          messages: updated.map(m=>({ role:m.role, content:m.content })),
        }),
      });

      if(!res.ok) {
        const errData = await res.json().catch(()=>({}));
        throw new Error(errData.error?.message || `API error ${res.status}`);
      }

      const data = await res.json();
      const reply = data.content?.find(c=>c.type==='text')?.text
        || 'माफ करें, कुछ गड़बड़ हुई। / Sorry, something went wrong. Please try again.';
      setMessages(p=>[...p,{ role:'assistant', content:reply }]);
    } catch(err) {
      console.error('ChatBot error:', err);
      setMessages(p=>[...p,{ role:'assistant', content:`⚠️ Connection problem. कृपया फिर try करें।\n(${err.message})` }]);
    } finally { setLoading(false); }
  };

  const reset = ()=>{
    setMessages([{ role:'assistant', content:'नमस्ते! 🙏 मैं KaamBot हूं!\n\nक्या आप काम ढूंढ रहे हैं या किसी को काम पर रखना चाहते हैं?\n(Are you a worker or a hirer?)' }]);
    setShowQuick(true);
    setInput('');
  };

  /* Render text with basic bold markdown */
  const renderText = (text) =>
    text.split('\n').map((line,i,arr)=>{
      const parts = line.split(/(\*\*[^*]+\*\*)/g).map((p,j)=>
        p.startsWith('**')&&p.endsWith('**') ? <strong key={j}>{p.slice(2,-2)}</strong> : p
      );
      return <span key={i}>{parts}{i<arr.length-1&&<br/>}</span>;
    });

  const btnBottom = 28 - pos.y;
  const btnRight  = 28 - pos.x;

  return (
    <>
      <style>{`
        @keyframes kbIn{from{opacity:0;transform:translateY(16px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes voicePulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.4)}70%{box-shadow:0 0 0 12px rgba(239,68,68,0)}}
        .kb-fab{transition:transform 0.25s,box-shadow 0.25s!important}
        .kb-fab:hover{transform:scale(1.1)!important;box-shadow:0 8px 28px rgba(247,148,29,0.55)!important}
      `}</style>

      {/* ── FAB (draggable) ── */}
      <div
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        style={{
          position:'fixed', bottom:btnBottom, right:btnRight, zIndex:999,
          cursor: dragging ? 'grabbing' : 'grab',
          userSelect:'none', WebkitUserSelect:'none',
        }}
      >
        {/* Tooltip */}
        {!open && (
          <div style={{
            position:'absolute', bottom:70, right:0, whiteSpace:'nowrap',
            background:'var(--earth)', color:'white',
            borderRadius:'var(--r-sm)', padding:'8px 14px', fontSize:12, fontWeight:600,
            boxShadow:'var(--shadow-lg)', pointerEvents:'none', animation:'kbIn 0.4s ease',
            lineHeight:1.4,
          }}>
            💬 Ask KaamBot
            <div style={{ fontSize:10,opacity:0.6,marginTop:2 }}>हिंदी · मराठी · English · 🎤 Voice</div>
            <div style={{ position:'absolute',bottom:-5,right:20,width:10,height:10,background:'var(--earth)',transform:'rotate(45deg)' }}/>
          </div>
        )}
        <button
          className="kb-fab"
          onClick={()=>{ if(!isDragMove.current){ setOpen(o=>!o); setMinimized(false); } }}
          style={{
            width:60, height:60, borderRadius:'50%',
            background: open ? 'var(--earth)' : 'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
            border:'3px solid white', cursor: dragging?'grabbing':'pointer',
            boxShadow:'0 4px 20px rgba(247,148,29,0.4)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:26,
          }}
        >{open ? '✕' : '🤖'}</button>
      </div>

      {/* ── Chat window ── */}
      {open && !minimized && (
        <div style={{
          position:'fixed',
          bottom: btnBottom + 72,
          right:  btnRight,
          zIndex:998, width:376, height:574,
          borderRadius:'var(--r-lg)', background:'white',
          boxShadow:'0 16px 64px rgba(26,18,9,0.25)', border:'1px solid var(--border)',
          display:'flex', flexDirection:'column',
          animation:'kbIn 0.3s ease', overflow:'hidden',
        }}>

          {/* Header */}
          <div style={{ background:'linear-gradient(135deg,var(--earth) 0%,var(--earth-2) 100%)',padding:'14px 18px',flexShrink:0 }}>
            <div style={{ display:'flex',alignItems:'center',gap:10 }}>
              <div style={{
                width:42,height:42,borderRadius:'50%',flexShrink:0,
                background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,
              }}>🤖</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700,fontSize:15,color:'white',fontFamily:'var(--font-display)' }}>KaamBot</div>
                <div style={{ fontSize:11,color:'rgba(255,255,255,0.5)',display:'flex',alignItems:'center',gap:4 }}>
                  <span style={{ width:6,height:6,borderRadius:'50%',background:'#34C759',display:'inline-block' }}/>
                  Online · हिंदी · मराठी · English · 🎤 Voice
                </div>
              </div>
              <div style={{ display:'flex',gap:6 }}>
                <button onClick={reset} title="New chat" style={{ background:'rgba(255,255,255,0.12)',border:'none',color:'rgba(255,255,255,0.7)',borderRadius:8,width:30,height:30,cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center' }}>↺</button>
                <button onClick={()=>setMinimized(true)} style={{ background:'rgba(255,255,255,0.12)',border:'none',color:'rgba(255,255,255,0.7)',borderRadius:8,width:30,height:30,cursor:'pointer',fontSize:16,display:'flex',alignItems:'center',justifyContent:'center' }}>−</button>
              </div>
            </div>
            {/* Language pills */}
            <div style={{ display:'flex',gap:5,marginTop:10,flexWrap:'wrap' }}>
              {['🇮🇳 Hindi','🟠 Marathi','🇬🇧 English','🎤 Voice'].map(l=>(
                <span key={l} style={{ fontSize:10,padding:'2px 8px',borderRadius:10,fontWeight:600,background:'rgba(247,148,29,0.2)',color:'rgba(255,255,255,0.75)',border:'1px solid rgba(247,148,29,0.35)' }}>{l}</span>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1,overflowY:'auto',padding:14,display:'flex',flexDirection:'column',gap:10,background:'var(--bg)' }}>
            {messages.map((m,i)=>(
              <div key={i} style={{ display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start' }}>
                {m.role==='assistant' && (
                  <div style={{
                    width:28,height:28,borderRadius:'50%',flexShrink:0,marginRight:7,marginTop:2,fontSize:14,
                    background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',
                    display:'flex',alignItems:'center',justifyContent:'center',
                  }}>🤖</div>
                )}
                <div style={{
                  maxWidth:'78%',padding:'10px 13px',
                  borderRadius:m.role==='user'?'16px 16px 4px 16px':'16px 16px 16px 4px',
                  background:m.role==='user'?'linear-gradient(135deg,var(--saffron),var(--saffron-dark))':'white',
                  color:m.role==='user'?'white':'var(--earth)',
                  fontSize:13.5,lineHeight:1.6,
                  boxShadow:'0 1px 4px rgba(26,18,9,0.08)',
                  border:m.role==='assistant'?'1px solid var(--border)':'none',
                  fontFamily:"'Poppins','Noto Sans Devanagari',sans-serif",
                  whiteSpace:'pre-wrap',
                }}>
                  {renderText(m.content)}
                  {m.role==='assistant' && (
                    <div style={{ fontSize:10,opacity:0.4,marginTop:5,textAlign:'right' }}>
                      {new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display:'flex',alignItems:'center',gap:8 }}>
                <div style={{ width:28,height:28,borderRadius:'50%',fontSize:14,background:'linear-gradient(135deg,var(--saffron),var(--saffron-light))',display:'flex',alignItems:'center',justifyContent:'center' }}>🤖</div>
                <div style={{ background:'white',padding:'11px 14px',borderRadius:'16px 16px 16px 4px',border:'1px solid var(--border)',boxShadow:'0 1px 4px rgba(26,18,9,0.08)' }}>
                  <Dots/>
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* Quick questions */}
          {showQuick && messages.length<=2 && (
            <div style={{ padding:'8px 12px',background:'white',borderTop:'1px solid var(--border)',flexShrink:0 }}>
              <div style={{ fontSize:10,color:'var(--gray-warm)',fontWeight:700,marginBottom:7,textTransform:'uppercase',letterSpacing:0.05 }}>Quick questions</div>
              <div style={{ display:'flex',gap:5,flexWrap:'wrap' }}>
                {QUICK.map(q=>(
                  <button key={q.label} onClick={()=>sendMessage(q.text)} style={{
                    padding:'4px 10px',borderRadius:14,border:'1.5px solid var(--border)',
                    background:'var(--bg)',fontSize:11,fontWeight:500,cursor:'pointer',
                    color:'var(--earth)',fontFamily:"'Poppins','Noto Sans Devanagari',sans-serif",
                    transition:'all 0.15s',lineHeight:1.4,
                  }}
                    onMouseEnter={e=>{ e.target.style.borderColor='var(--saffron)';e.target.style.color='var(--saffron)';e.target.style.background='var(--saffron-pale)'; }}
                    onMouseLeave={e=>{ e.target.style.borderColor='var(--border)';e.target.style.color='var(--earth)';e.target.style.background='var(--bg)'; }}
                  >{q.label}</button>
                ))}
              </div>
            </div>
          )}

          {/* Input row */}
          <div style={{ padding:'10px 14px',background:'white',borderTop:'1px solid var(--border)',flexShrink:0,display:'flex',gap:8,alignItems:'flex-end' }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMessage(); } }}
              placeholder="Hindi, Marathi ya English mein likhein... 🙏"
              rows={1}
              disabled={loading||listening}
              style={{
                flex:1,border:'2px solid var(--border)',borderRadius:10,
                padding:'9px 12px',fontSize:13.5,resize:'none',
                fontFamily:"'Poppins','Noto Sans Devanagari',sans-serif",
                outline:'none',lineHeight:1.4,maxHeight:90,overflowY:'auto',
                background:'var(--bg)',color:'var(--earth)',transition:'border-color 0.2s',
              }}
              onFocus={e=>e.target.style.borderColor='var(--saffron)'}
              onBlur={e=>e.target.style.borderColor='var(--border)'}
            />

            {/* Voice button */}
            {voiceSupport && (
              <button
                onClick={listening ? stopVoice : startVoice}
                title={listening ? 'Stop listening' : 'Speak in Hindi, Marathi or English'}
                style={{
                  width:40,height:40,borderRadius:'50%',border:'none',flexShrink:0,
                  background: listening ? '#EF4444' : 'var(--bg)',
                  color: listening ? 'white' : 'var(--gray-warm)',
                  cursor:'pointer',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center',
                  transition:'all 0.2s',
                  border: listening ? 'none' : '2px solid var(--border)',
                  animation: listening ? 'voicePulse 1.5s infinite' : 'none',
                }}
              >{listening ? '⏹' : '🎤'}</button>
            )}

            {/* Send button */}
            <button
              onClick={()=>sendMessage()}
              disabled={(!input.trim()&&!listening)||loading}
              style={{
                width:40,height:40,borderRadius:'50%',border:'none',flexShrink:0,
                background: input.trim()&&!loading
                  ? 'linear-gradient(135deg,var(--saffron),var(--saffron-dark))'
                  : 'var(--border)',
                color:'white',cursor:input.trim()&&!loading?'pointer':'default',
                fontSize:16,display:'flex',alignItems:'center',justifyContent:'center',
                transition:'all 0.2s',
                boxShadow:input.trim()?'0 3px 10px rgba(247,148,29,0.4)':'none',
              }}
            >{loading?'⏳':'➤'}</button>
          </div>

          {/* Voice listening indicator */}
          {listening && (
            <div style={{
              position:'absolute',bottom:68,left:'50%',transform:'translateX(-50%)',
              background:'#EF4444',color:'white',borderRadius:20,padding:'6px 16px',
              fontSize:12,fontWeight:700,display:'flex',alignItems:'center',gap:6,
              boxShadow:'0 4px 12px rgba(239,68,68,0.4)',
            }}>
              <span style={{ width:8,height:8,borderRadius:'50%',background:'white',animation:'kbDot 0.8s infinite',display:'inline-block' }}/>
              Listening... बोलिए / बोला
            </div>
          )}
        </div>
      )}

      {/* Minimized bar */}
      {open && minimized && (
        <div onClick={()=>setMinimized(false)} style={{
          position:'fixed', bottom:btnBottom+72, right:btnRight,
          zIndex:998, background:'var(--earth)', color:'white',
          borderRadius:'var(--r-sm)', padding:'10px 18px',
          cursor:'pointer', display:'flex', alignItems:'center', gap:10,
          boxShadow:'var(--shadow-lg)', animation:'kbIn 0.2s ease',
        }}>
          <span style={{ fontSize:18 }}>🤖</span>
          <div><div style={{ fontWeight:600,fontSize:13 }}>KaamBot</div><div style={{ fontSize:10,opacity:0.6 }}>Click to open</div></div>
          <span style={{ marginLeft:6,opacity:0.6 }}>↑</span>
        </div>
      )}
    </>
  );
}
