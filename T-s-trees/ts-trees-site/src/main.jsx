import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase, liveMode, quoteFunctionName, fromDatabase } from './backend.js';
import './styles.css';
import './figma.css';

const STORAGE_KEY = 'ts-trees-quote-requests-v1';
const demoRequests = [
  { id: 'TT-DEMO-1042', name: 'Jordan Miller', email: 'jordan@example.com', phone: '(555) 010-0142', service: 'Pruning', description: 'Branches over the driveway need trimming before winter.', received: '2026-11-17T14:20:00.000Z', status: 'New', demo: true },
  { id: 'TT-DEMO-1041', name: 'Casey Brown', email: 'casey@example.com', phone: '', service: 'Tree removal', description: 'A dead tree near the back fence. I would like an estimate for safe removal.', received: '2026-11-16T18:05:00.000Z', status: 'Contacted', demo: true },
  { id: 'TT-DEMO-1040', name: 'Alex Rivera', email: '', phone: '(555) 010-0188', service: 'Other', description: 'Looking for advice about a leaning tree near our shed.', received: '2026-11-15T10:40:00.000Z', status: 'Estimate scheduled', demo: true },
];

function loadRequests() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch { /* browser storage may be disabled */ }
  return demoRequests;
}

function saveRequests(requests) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(requests)); return true; }
  catch { return false; }
}

const Leaf = ({ size = 25 }) => <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M27.7 4.3C12.5 3.5 4.2 9.9 4.2 19.3c0 4.9 3.5 8.3 8.3 8.3 9.4 0 15.8-8.3 15.2-23.3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M7 25c4.4-6.1 9.5-9.3 17.7-13.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>;
const Arrow = () => <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const Icon = ({ type }) => {
  const paths = {
    pruning: <><path d="M10 18 4 24m4-9 9 9M20 5l7 7-6 6-7-7 6-6Z"/><circle cx="8" cy="16" r="3"/><circle cx="17" cy="25" r="3"/></>,
    removal: <><path d="M16 5v23M9 13l7-8 7 8M7 20l9-10 9 10M4 28h24"/></>,
    other: <><path d="M16 4c7 0 12 5 12 12S23 28 16 28 4 23 4 16 9 4 16 4Z"/><path d="M16 11v6m0 4h.01"/></>,
    clipboard: <><rect x="7" y="6" width="20" height="23" rx="2"/><path d="M12 6V4h10v2M12 14h10m-10 6h10"/></>,
    bell: <><path d="M7 23h18l-2-3v-6a7 7 0 0 0-14 0v6l-2 3Zm6 4h6"/></>,
    phone: <><path d="M10 5 6 9c.5 8 9 16.5 17 17l4-4-6-5-3 3a19 19 0 0 1-6-6l3-3-5-6Z"/></>,
  };
  return <svg className="line-icon" width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
};

function App() {
  const [page, setPage] = useState(() => window.location.hash === '#owner' ? 'owner' : 'home');
  const [requests, setRequests] = useState(() => liveMode ? [] : loadRequests());
  const [receipt, setReceipt] = useState(null);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: '', description: '' });
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(liveMode);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [ownerError, setOwnerError] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  useEffect(() => {
    const onHash = () => { setPage(window.location.hash === '#owner' ? 'owner' : 'home'); setReceipt(null); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { if (!selectedId && requests.length) setSelectedId(requests[0].id); }, [requests, selectedId]);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (active) { setSession(data?.session ?? null); setAuthLoading(false); if (error) setOwnerError(error.message); }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) { setSession(nextSession); setAuthLoading(false); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!supabase || !session) return;
    let active = true;
    setRequestsLoading(true);
    (async () => {
      const { data: owner, error: ownerLookupError } = await supabase.from('owner_accounts')
        .select('user_id').eq('user_id', session.user.id).maybeSingle();
      if (!active) return;
      if (ownerLookupError || !owner) {
        setOwnerError('This account is not enabled for the owner dashboard.');
        setRequests([]); setRequestsLoading(false); return;
      }
      const { data, error: queryError } = await supabase.from('quote_requests').select('*').order('received_at', { ascending: false });
      if (!active) return;
      if (queryError) setOwnerError('Could not load the requests. Please try again.');
      else { setOwnerError(''); setRequests(data.map(fromDatabase)); setSelectedId(data[0]?.reference_number ?? null); }
      setRequestsLoading(false);
    })();
    return () => { active = false; };
  }, [session?.user?.id]);

  const visible = useMemo(() => requests.filter(r => (filter === 'All' || r.status === filter) && `${r.name} ${r.id} ${r.service}`.toLowerCase().includes(search.toLowerCase())).sort((a,b) => new Date(b.received) - new Date(a.received)), [requests, filter, search]);
  const selected = requests.find(r => r.id === selectedId);

  function goHome(section) {
    setMenuOpen(false);
    if (window.location.hash) window.location.hash = '';
    setPage('home'); setReceipt(null);
    if (section) setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }), 20);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function goOwner() { setMenuOpen(false); window.location.hash = 'owner'; setPage('owner'); window.scrollTo(0,0); }
  async function submit(e) {
    e.preventDefault(); setError('');
    const clean = Object.fromEntries(Object.entries(form).map(([k,v]) => [k, v.trim()]));
    if (!clean.name || !clean.service || !clean.description || (!clean.email && !clean.phone)) { setError('Please add your name, service, work description, and at least one way to contact you.'); return; }
    if (clean.name.length < 2 || clean.name.length > 120 || clean.description.length < 10 || clean.description.length > 2000) { setError('Please enter a name and a work description between 10 and 2000 characters.'); return; }
    if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) { setError('Please enter a valid email address.'); return; }
    if (clean.phone && clean.phone.replace(/\D/g, '').length < 10) { setError('Please enter a phone number with at least 10 digits.'); return; }
    setSubmitting(true);
    if (supabase) {
      try {
        const { data, error: functionError } = await supabase.functions.invoke(quoteFunctionName, { body: { ...clean, website } });
        if (functionError) {
          let message = 'The request could not be saved. Please try again.';
          try { const detail = await functionError.context?.json(); if (detail?.error) message = detail.error; } catch { /* use the general message */ }
          throw new Error(message);
        }
        if (!data?.reference_number) throw new Error('No reference number was returned. Please try again.');
        setReceipt({ ...clean, id: data.reference_number, received: data.received_at, status: 'New', demo: false });
        setForm({ name: '', email: '', phone: '', service: '', description: '' }); setWebsite('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (submissionError) { setError(submissionError.message); }
      finally { setSubmitting(false); }
      return;
    }
    let id;
    do {
      const suffix = Array.from(crypto.getRandomValues(new Uint8Array(6))).map(n => (n % 36).toString(36).toUpperCase()).join('');
      id = `TT-${new Date().getFullYear()}-${suffix}`;
    } while (requests.some(r => r.id === id));
    const request = { ...clean, id, received: new Date().toISOString(), status: 'New', demo: false };
    const next = [request, ...requests];
    if (!saveRequests(next)) { setError('This browser could not save the request. Please enable browser storage and try again.'); setSubmitting(false); return; }
    setRequests(next); setReceipt(request); setSelectedId(request.id); setForm({ name: '', email: '', phone: '', service: '', description: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSubmitting(false);
  }
  async function changeStatus(status) {
    if (supabase) {
      const current = requests.find(r => r.id === selectedId);
      if (!current) return;
      const { error: updateError } = await supabase.from('quote_requests').update({ status }).eq('id', current.databaseId);
      if (updateError) { setOwnerError('The status could not be saved. Please try again.'); return; }
    }
    const next = requests.map(r => r.id === selectedId ? { ...r, status } : r);
    if (supabase || saveRequests(next)) setRequests(next);
  }
  async function signIn(e) {
    e.preventDefault(); setOwnerError(''); setLoginBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: loginEmail.trim(), password: loginPassword });
    if (signInError) setOwnerError(signInError.message);
    setLoginBusy(false); setLoginPassword('');
  }
  async function signOut() {
    await supabase.auth.signOut(); setSession(null); setRequests([]); setSelectedId(null); setOwnerError('');
  }
  async function copyRef() {
    if (!receipt) return;
    try { await navigator.clipboard.writeText(receipt.id); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { /* reference remains selectable */ }
  }

  return <>
    <header className="site-header">
      <div className="container header-inner">
        <button className="brand" onClick={() => goHome()} aria-label="T's Trees home"><span className="figma-logo" aria-hidden="true"/><span className="sr-only">T’s Trees</span></button>
        <nav className={menuOpen ? 'open' : ''} aria-label="Main navigation">
          <button onClick={() => goHome()}>Home</button><button onClick={() => goHome('about')}>About</button><button onClick={() => goHome('gallery')}>Gallery</button><button onClick={() => goHome('quote')}>Contact Us</button><button onClick={() => goHome('services')}>Services</button>
          <button className="mobile-owner" onClick={goOwner}>{liveMode ? 'Owner dashboard' : 'Owner demo'}</button>
        </nav>
        <div className="header-actions"><a className="call-now" href="tel:+15182215323">Call now</a><button className="header-cta" onClick={() => goHome('quote')}>Get a free quote</button></div>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '✕' : '☰'}</button>
      </div>
    </header>

    {page === 'owner' ? <main className="owner-main">
      <div className="container">
        <div className="owner-heading"><div><div className="eyebrow">OWNER VIEW <span className="eyebrow-line"/></div><h1>Request dashboard</h1><p>Review quote requests and track your next follow-up.</p></div><div className="owner-actions">{liveMode && session && <button className="text-link" onClick={signOut}>Sign out</button>}<button className="text-link" onClick={() => goHome('quote')}>← Back to website</button></div></div>
        {authLoading ? <div className="owner-gate"><p>Checking your session…</p></div> : !(liveMode ? session : ownerOpen) ? <div className="owner-gate"><div className="gate-symbol"><Leaf size={33}/></div>{liveMode ? <><h2>Owner sign in</h2><p>Sign in with Thomas’s owner account to review submitted requests.</p><form className="login-form" onSubmit={signIn}><label htmlFor="owner-email">Email address</label><input id="owner-email" type="email" autoComplete="username" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} required/><label htmlFor="owner-password">Password</label><input id="owner-password" type="password" autoComplete="current-password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} required/>{ownerError && <p className="form-error" role="alert">{ownerError}</p>}<button className="button primary" type="submit" disabled={loginBusy}>{loginBusy ? 'Signing in…' : 'Sign in'}</button></form></> : <><h2>See the owner workflow</h2><p>This is a demonstration of Thomas’s private dashboard. Select the button below to explore sample requests or a request you submitted on this device.</p><button className="button primary" onClick={() => setOwnerOpen(true)}>Open demo dashboard <Arrow/></button><span>No live account or sign-in is connected in this prototype.</span></>}</div> : <>
          <div className="demo-notice"><span className="notice-dot"/> {liveMode ? 'Live owner view · Customer details are restricted to the authorized owner account.' : 'Demo mode · Requests are saved in this browser only. No email or text alerts are sent.'}</div>
          {ownerError && <p className="form-error" role="alert">{ownerError}</p>}
          {requestsLoading && <p className="loading-note">Loading requests…</p>}
          <div className="stat-row"><div className="stat-card"><span>All requests</span><strong>{requests.length}</strong><small>{liveMode ? 'Total saved requests' : 'Total in this browser'}</small></div><div className="stat-card"><span>New</span><strong>{requests.filter(r=>r.status==='New').length}</strong><small>Awaiting follow-up</small></div><div className="stat-card"><span>Contacted</span><strong>{requests.filter(r=>r.status==='Contacted').length}</strong><small>Conversation started</small></div><div className="stat-card"><span>Estimates scheduled</span><strong>{requests.filter(r=>r.status==='Estimate scheduled').length}</strong><small>Next visit arranged</small></div></div>
          <div className="dashboard-grid"><section className="request-list" aria-label="Requests"><div className="list-top"><div><h2>Quote requests</h2><p>Select a request to see its details.</p></div><span className="count-pill">{visible.length}</span></div><div className="list-controls"><label className="search-wrap"><span className="sr-only">Search requests</span><svg viewBox="0 0 24 24" width="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="m15.5 15.5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name or reference"/></label><select aria-label="Filter by status" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>New</option><option>Contacted</option><option>Estimate scheduled</option></select></div><div className="request-items">{visible.length ? visible.map(r=><button key={r.id} className={`request-item ${selectedId===r.id?'selected':''}`} onClick={()=>setSelectedId(r.id)}><span className="item-row"><strong>{r.name}</strong><span className={`status ${r.status.toLowerCase().replace(' ','-')}`}>{r.status}</span></span><span className="item-service">{r.service} <span>·</span> {formatDate(r.received)}</span><span className="item-ref">{r.id} {r.demo && <em>Sample</em>}</span></button>) : <div className="empty-list">No requests match your search.</div>}</div></section>
          <section className="request-detail" aria-label="Request details">{selected ? <><div className="detail-top"><div><span className="section-kicker">REQUEST DETAILS</span><h2>{selected.name}</h2><span className="detail-ref">{selected.id}</span></div><span className={`status ${selected.status.toLowerCase().replace(' ','-')}`}>{selected.status}</span></div><div className="detail-fields"><div><span>Service</span><strong>{selected.service}</strong></div><div><span>Received</span><strong>{formatFullDate(selected.received)}</strong></div><div><span>Email</span><strong>{selected.email ? <a href={`mailto:${selected.email}`}>{selected.email}</a> : 'Not provided'}</strong></div><div><span>Phone</span><strong>{selected.phone ? <a href={`tel:${selected.phone.replace(/[^\d+]/g,'')}`}>{selected.phone}</a> : 'Not provided'}</strong></div></div><div className="description-box"><span>WORK DESCRIPTION</span><p>{selected.description}</p></div><div className="status-editor"><label htmlFor="status">Follow-up status</label><select id="status" value={selected.status} onChange={e=>changeStatus(e.target.value)}><option>New</option><option>Contacted</option><option>Estimate scheduled</option></select></div><p className="detail-note">Use the contact information above to discuss the work and arrange an estimate visit if needed.</p></> : <div className="empty-detail">Select a request to view its details.</div>}</section></div>
        </>}
      </div>
    </main> : receipt ? <main className="receipt-main"><div className="container receipt-container"><div className="success-mark">✓</div><div className="eyebrow">REQUEST SAVED <span className="eyebrow-line"/></div><h1>Your request is in.</h1><p className="receipt-lede">Thanks, {receipt.name.split(' ')[0]}. Keep your reference number handy. {liveMode ? "Your request is saved for Thomas to review and follow up using the contact information you provided." : "In the planned service, Thomas would follow up using the contact information you provided before scheduling an appointment."}</p><div className="receipt-card"><span>YOUR REFERENCE NUMBER</span><div><strong>{receipt.id}</strong><button onClick={copyRef}>{copied?'Copied!':'Copy number'}</button></div><p>{receipt.service} · {formatFullDate(receipt.received)}</p></div>{!liveMode && <div className="receipt-note"><strong>Prototype note</strong><p>This request is saved only in this browser for the dashboard demo. It has not been sent to T’s Trees, and no email or text was sent.</p></div>}<div className="receipt-actions"><button className="button primary" onClick={goOwner}>{liveMode ? "View owner dashboard" : "View in owner demo"} <Arrow/></button><button className="button outline" onClick={() => goHome()}>Back to home</button></div></div></main> : <main>
      <section className="hero"><div className="container hero-grid"><div className="hero-copy"><span className="hero-kicker">T’S TREES · CAPITAL REGION</span><h1>Tree care done right.</h1><p>Locally owned. Safety focused. Ready to hear about your project.</p><div className="hero-actions"><button className="button cream" onClick={() => goHome('quote')}>Get a free quote today</button><button className="hero-link" onClick={() => goHome('services')}>Explore our services ↓</button></div><div className="hero-meta">{liveMode ? "Quote requests are saved securely for owner review" : "Class project prototype · Requests are saved in this browser only"}</div></div></div></section>
      <section className="about-section section-pad" id="about"><div className="container about-content"><h2>About us</h2><p>T’s Trees helps homeowners in New York’s Capital Region get started with tree care. Tell us about the work you need, and Thomas can review the details before discussing an estimate visit.</p><div className="about-actions"><button className="button primary" onClick={() => goHome('quote')}>Get a free quote</button><a className="button outline" href="tel:+15182215323">Call now</a></div></div></section>
      <section className="services section-pad" id="services"><div className="container"><div className="section-intro"><div><h2>Our services</h2><p>Locally owned. Safety focused. Results driven.</p></div></div><div className="service-grid"><article><h3>Tree removal</h3><div className="service-icon"><Icon type="removal"/></div><p>Tell us about a tree that may need to come down.</p></article><article><h3>Tree pruning</h3><div className="service-icon"><Icon type="pruning"/></div><p>Share which branches need attention.</p></article><article><h3>Stump grinding</h3><div className="service-icon"><Icon type="other"/></div><p>Describe the stump and where it sits.</p></article><article><h3>Hedge trimming</h3><div className="service-icon"><Icon type="pruning"/></div><p>Let us know what you would like trimmed.</p></article></div><button className="button service-cta" onClick={() => goHome('quote')}>Get a free quote</button></div></section>
      <section className="gallery-section section-pad" id="gallery"><div className="container"><h2>Our best work</h2><p>A place to showcase completed projects.</p><button className="button primary" onClick={() => goHome('quote')}>Get a free quote today!</button><div className="gallery-grid" aria-label="Gallery placeholders"><div><span>Tree removal</span><div>Project photo coming soon</div></div><div><span>Tree pruning</span><div>Project photo coming soon</div></div><div><span>Stump grinding</span><div>Project photo coming soon</div></div><div><span>Hedge trimming</span><div>Project photo coming soon</div></div></div></div></section>
      <section className="process section-pad" id="process"><div className="container process-layout"><div><div className="eyebrow">A CLEAR NEXT STEP <span className="eyebrow-line"/></div><h2>Here’s what<br/>happens next.</h2><p>Give us the details once, then use your reference number if you need to follow up.</p></div><div className="steps"><div><span>01</span><div><h3>Send the details</h3><p>Choose a service, describe the work, and leave a phone number or email address.</p></div></div><div><span>02</span><div><h3>Get a reference number</h3><p>After your request is saved, you’ll see a unique number on the confirmation screen.</p></div></div><div><span>03</span><div><h3>Talk through the work</h3><p>Thomas reviews the request and contacts you to discuss the job and an estimate visit if needed.</p></div></div></div></div></section>
      <section className="quote-section section-pad" id="quote"><div className="container quote-grid"><div className="quote-aside"><div className="eyebrow light">LET’S GET STARTED <span className="eyebrow-line"/></div><h2>Tell us about<br/>your project.</h2><p>A few details help Thomas understand the work before reaching out.</p><div className="aside-rule"/><div className="aside-feature"><Icon type="clipboard"/><span><strong>Simple request</strong><small>Just the essentials to get started.</small></span></div><div className="aside-feature"><Icon type="bell"/><span><strong>Clear confirmation</strong><small>Get a reference number immediately.</small></span></div><div className="aside-feature"><Icon type="phone"/><span><strong>Personal follow-up</strong><small>Discuss the job before an appointment.</small></span></div></div><div className="form-panel"><div className="form-heading"><span>QUOTE REQUEST</span><h3>What can we help you with?</h3><p>Fields marked * are required. Provide a phone number or email address.</p></div><form onSubmit={submit} noValidate><div className="hp-field" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex="-1" autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></div><div className="field"><label htmlFor="name">Your name <b>*</b></label><input id="name" name="name" autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your full name" required/></div><div className="field"><label htmlFor="service">Type of service <b>*</b></label><select id="service" name="service" value={form.service} onChange={e=>setForm({...form,service:e.target.value})} required><option value="">Select a service</option><option>Tree removal</option><option>Pruning</option><option>Stump grinding</option><option>Hedge trimming</option><option>Other</option></select></div><div className="field"><label htmlFor="description">Describe the work <b>*</b></label><textarea id="description" name="description" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="For example, a branch is hanging over my driveway..." required/></div><div className="form-divider"><span>HOW CAN WE REACH YOU?</span></div><div className="field-pair"><div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></div><div className="field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="(555) 000-0000"/></div></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button primary submit" type="submit" disabled={submitting}>{submitting ? "Saving request…" : "Submit quote request"} <Arrow/></button><p className="form-disclaimer">{liveMode ? "Your contact details are stored for the owner to review. An appointment is not scheduled until Thomas follows up." : "Class project prototype: submissions stay in this browser and are not sent to T’s Trees."}</p></form></div></div></section>
    </main>}
    <footer><div className="container footer-inner"><div className="footer-main"><div className="footer-brand">T’s <span>TREES</span></div><div className="footer-contact"><a href="mailto:tstreesllc@gmail.com">tstreesllc@gmail.com</a><a href="tel:+15182215323">(518) 221-5323</a></div><button className="button footer-cta" onClick={() => goHome('quote')}>Get a quote</button></div><div className="footer-links"><h3>Explore</h3><button onClick={() => goHome()}>Home</button><button onClick={() => goHome('services')}>Services</button><button onClick={() => goHome('about')}>About</button><button onClick={() => goHome('gallery')}>Gallery</button><button onClick={() => goHome('quote')}>Contact</button><button onClick={goOwner}>{liveMode ? 'Owner dashboard' : 'Owner demo'}</button></div><div className="footer-links"><h3>Our services</h3><span>Tree removal</span><span>Tree pruning</span><span>Stump grinding</span><span>Hedge trimming</span></div><div className="footer-links service-areas"><h3>Service areas</h3><span>Albany, NY</span><span>Troy, NY</span><span>Colonie, NY</span><span>Capital Region</span></div></div><div className="container footer-bottom">{liveMode ? "Quote requests are stored in Supabase and visible to the authorized owner." : "Class project prototype · No live quote service or notifications are connected."}</div></footer>
  </>;
}

function formatDate(iso) { return new Date(iso).toLocaleDateString('en-US', { month:'short', day:'numeric' }); }
function formatFullDate(iso) { return new Date(iso).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' }); }

createRoot(document.getElementById('root')).render(<App/>);
