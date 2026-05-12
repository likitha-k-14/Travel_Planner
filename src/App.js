/**
 * VoyageAI — App.jsx
 * Premium AI Travel Planner
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MapPin, Calendar, Users, Wallet, Sparkles,
  Sun, Coins, Languages, Globe,
  Map, CheckCircle2, ChevronRight, Plus, Minus,
  Trash2, Edit3,
  ArrowRight, Info,
  CloudSun, Compass, Camera, LogOut, Share2, FileDown, Link2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthScreen from './AuthScreen';
import {
  FALLBACK_ATTRACTIONS,
  geocodeDestination,
  generateFallbackItinerary,
  fetchTripCompanionData,
  buildShareLinkFromTrip,
  tryDecodeShareHash,
  clearShareHash,
  exportTripPdf,
  whatsappShareUrl,
  stableKmFromName,
} from './tripServices';

/* ─── Design tokens ─── */
const gradientText = {
  background: 'linear-gradient(to right, #9333ea, #3b82f6, #ec4899)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const glassCard = {
  background: 'rgba(255,255,255,0.06)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: '1.5rem',
  boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
};

const accentGrad = 'linear-gradient(135deg, #9333ea, #3b82f6, #ec4899)';

/* ─── Constants ─── */
const USER_KEY   = 'voyage_ai_user';
const tripsKey   = (u) => `voyage_ai_trips_${u?.sub || 'guest'}`;
const getDayName = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short' });
const formatCurrency = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

/* ─── App ─── */
export default function App() {
  const hasGoogleOAuth = !!process.env.REACT_APP_GOOGLE_CLIENT_ID;

  /* auth */
  const [user, setUser] = useState(() => {
    try { const r = localStorage.getItem(USER_KEY); return r ? JSON.parse(r) : null; }
    catch { return null; }
  });

  /* views: landing | form | loading | dashboard | saved */
  const [activeView,   setActiveView]   = useState('landing');
  const [loadingStep,  setLoadingStep]  = useState(0);
  const [loadingMode,  setLoadingMode]  = useState('generate');

  /* form state */
  const [destination, setDestination] = useState('');
  const [startDate,   setStartDate]   = useState('');
  const [endDate,     setEndDate]     = useState('');
  const [budget,      setBudget]      = useState('mid');
  const [travelStyle, setTravelStyle] = useState('solo');
  const [interests,   setInterests]   = useState([]);
  const [group,       setGroup]       = useState({ adults: 2, kids: 0, elders: 0 });
  const [notes,       setNotes]       = useState('');

  /* trip data */
  const [tripData,    setTripData]    = useState(null);
  const [activeDay,   setActiveDay]   = useState(0);
  const [savedTrips,  setSavedTrips]  = useState([]);

  /* checklist */
  const [todoItems, setTodoItems] = useState([
    { id: 1, text: 'Book Flights ✈️',       completed: false },
    { id: 2, text: 'Book Hotels 🏨',         completed: false },
    { id: 3, text: 'ID Proof 🪪',           completed: false },
    { id: 4, text: 'Medicines 💊',           completed: false },
    { id: 5, text: 'Clothes 👗',             completed: false },
    { id: 6, text: 'Chargers 🔋',           completed: false },
    { id: 7, text: 'Travel Insurance 🛡',   completed: false },
  ]);
  const [newTodo, setNewTodo] = useState('');

  /* ui */
  const [toast,     setToast]     = useState('');
  const [savePulse, setSavePulse] = useState(false);

  /* ─── Side effects ─── */
  useEffect(() => {
    try {
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
    } catch { /* noop */ }
  }, [user]);

  useEffect(() => {
    if (!user) { setSavedTrips([]); return; }
    try { const r = localStorage.getItem(tripsKey(user)); setSavedTrips(r ? JSON.parse(r) : []); }
    catch { setSavedTrips([]); }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    try { localStorage.setItem(tripsKey(user), JSON.stringify(savedTrips)); }
    catch { /* noop */ }
  }, [user, savedTrips]);

  /* Shared link import */
  useEffect(() => {
    const shared = tryDecodeShareHash();
    if (!shared?.itinerary?.length) return;
    clearShareHash();
    setUser((p) => p || { sub: 'guest', name: 'Guest Traveler', picture: null, isGuest: true });
    setTripData({
      id: Date.now(),
      destination: shared.destination || 'Trip',
      country: shared.country || '',
      dates: shared.dates || { start: '', end: '' },
      weather: { forecast: null, current: null, sun: null },
      attractions: (FALLBACK_ATTRACTIONS[shared.destination] || FALLBACK_ATTRACTIONS.default).map((n) => ({ name: n })),
      countryInfo: null,
      photos: shared.photos?.length ? shared.photos : [`https://picsum.photos/seed/${shared.destination || 'trip'}/800/600`],
      rates: { USD: 0.012, EUR: 0.011 },
      itinerary: shared.itinerary,
      best_season: shared.best_season || '',
      packing_tips: shared.packing_tips || [],
      isHoliday: false,
      budgetTier: shared.budgetTier || 'mid',
      groupStats: shared.groupStats || { adults: 2, kids: 0, elders: 0 },
      travelMeta: { travelStyle: 'solo', interests: [], notes: '' },
    });
    setActiveView('dashboard');
    setActiveDay(0);
    showToast('✅ Shared itinerary loaded.');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* Toast auto-dismiss */
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg) => setToast(msg);

  /* ─── Auth ─── */
  const persistUser = useCallback((profile) => setUser(profile), []);
  const logout = useCallback(() => { setUser(null); setActiveView('landing'); setTripData(null); }, []);
  const guestLogin = useCallback(() => setUser({ sub: 'guest', name: 'Guest Traveler', picture: null, isGuest: true }), []);

  /* ─── Trip generation ─── */
  const generateTrip = useCallback(async () => {
    if (!destination || !startDate || !endDate) return;
    setActiveView('loading');
    setLoadingMode('generate');
    setLoadingStep(0);
    setActiveDay(0);

    const stepInterval = setInterval(() => setLoadingStep((p) => (p < 4 ? p + 1 : p)), 1600);

    try {
      const { lat, lng, country } = await geocodeDestination(destination);
      const companion = await fetchTripCompanionData(destination, lat, lng, country);

      const photos = companion.photos?.length
        ? companion.photos
        : [`https://picsum.photos/seed/${encodeURIComponent(destination)}/900/600`];

      const fallback = generateFallbackItinerary(destination, startDate, endDate);

      clearInterval(stepInterval);
      setTripData({
        id: Date.now(), destination, country,
        dates: { start: startDate, end: endDate },
        weather: { forecast: companion.weatherData, current: companion.currentWeather, sun: companion.sunData },
        attractions: companion.attractions,
        countryInfo: companion.countryDataArr?.[0] || null,
        photos, rates: companion.rates,
        itinerary: fallback.itinerary,
        best_season: fallback.best_season,
        packing_tips: fallback.packing_tips,
        isHoliday: false, budgetTier: budget,
        groupStats: { ...group },
        travelMeta: { travelStyle, interests: [...interests], notes },
      });
      setActiveView('dashboard');
    } catch (err) {
      console.error(err);
      clearInterval(stepInterval);
      const fallback = generateFallbackItinerary(destination, startDate, endDate);
      setTripData({
        id: Date.now(), destination, country: 'India',
        dates: { start: startDate, end: endDate },
        weather: { forecast: null, current: null, sun: null },
        attractions: (FALLBACK_ATTRACTIONS[destination] || FALLBACK_ATTRACTIONS.default).map((n) => ({ name: n })),
        countryInfo: null,
        photos: [`https://picsum.photos/seed/${encodeURIComponent(destination)}/900/600`],
        rates: { USD: 0.012, EUR: 0.011 },
        ...fallback, isHoliday: false, budgetTier: budget,
        groupStats: { ...group },
        travelMeta: { travelStyle, interests: [...interests], notes },
      });
      setActiveView('dashboard');
      showToast('⚠ Loaded offline fallback itinerary.');
    }
  }, [destination, startDate, endDate, budget, travelStyle, interests, group, notes]);

  /* Safety timeout while loading */
  useEffect(() => {
    if (activeView !== 'loading' || loadingMode !== 'generate') return;
    const safety = setTimeout(() => {
      const fallback = generateFallbackItinerary(
        destination || 'Goa',
        startDate || new Date().toISOString().split('T')[0],
        endDate   || new Date().toISOString().split('T')[0],
      );
      setTripData({
        id: Date.now(), destination: destination || 'Goa', country: 'India',
        dates: { start: startDate, end: endDate },
        weather: { forecast: null, current: null, sun: null },
        attractions: (FALLBACK_ATTRACTIONS[destination] || FALLBACK_ATTRACTIONS.default).map((n) => ({ name: n })),
        countryInfo: null,
        photos: [`https://picsum.photos/seed/${destination || 'goa'}/900/600`],
        rates: { USD: 0.012, EUR: 0.011 },
        ...fallback, isHoliday: false, budgetTier: budget,
        groupStats: { ...group },
        travelMeta: { travelStyle, interests: [...interests], notes },
      });
      setActiveView('dashboard');
      setActiveDay(0);
      showToast('⏱ Timeout — showing backup itinerary.');
    }, 16000);
    return () => clearTimeout(safety);
  }, [activeView, loadingMode]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ─── Save / Share ─── */
  const saveTrip = () => {
    if (!tripData || !user) return;
    setSavedTrips((prev) => {
      const idx = prev.findIndex((t) => t.id === tripData.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = tripData; return n; }
      return [...prev, tripData];
    });
    setSavePulse(true);
    setTimeout(() => setSavePulse(false), 1000);
    showToast('✅ Trip saved to your profile.');
  };

  const copyShareLink = async () => {
    if (!tripData) return;
    try {
      await navigator.clipboard.writeText(buildShareLinkFromTrip(tripData));
      showToast('🔗 Shareable link copied to clipboard.');
    } catch { showToast('❌ Could not copy link.'); }
  };

  const shareWhatsApp = () => {
    if (!tripData) return;
    const url  = buildShareLinkFromTrip(tripData);
    const text = `Check out my ${tripData.destination} itinerary on VoyageAI ✈️`;
    window.open(whatsappShareUrl(text, url), '_blank', 'noopener,noreferrer');
  };

  const shareInstagram = async () => {
    if (!tripData) return;
    const url     = buildShareLinkFromTrip(tripData);
    const caption = `My ${tripData.destination} trip — planned with VoyageAI ✈️\n${url}`;
    try { await navigator.clipboard.writeText(caption); showToast('📋 Caption + link copied. Paste into Instagram.'); }
    catch { showToast('❌ Copy failed.'); }
  };

  const exportPdf = async () => {
    if (!tripData) return;
    const g     = tripData.groupStats;
    const label = `${g.adults + g.kids + g.elders} traveler(s)`;
    try { await exportTripPdf(tripData, label); }
    catch (e) { console.error(e); showToast('❌ PDF export failed.'); }
  };

  /* ─── Derived values ─── */
  const tripBudgetPerDay = tripData?.budgetTier === 'budget' ? 3500 : tripData?.budgetTier === 'luxury' ? 18000 : 9000;
  const totalDays   = tripData?.itinerary?.length || 1;
  const totalPeople = tripData
    ? (tripData.groupStats.adults + tripData.groupStats.kids * 0.6 + tripData.groupStats.elders * 0.8)
    : (group.adults + group.kids * 0.6 + group.elders * 0.8);

  const LOADING_STEPS = useMemo(() => ([
    '📍 Locating your destination…',
    '🌤 Fetching weather forecast…',
    '🗺 Finding top attractions…',
    '💱 Live exchange rates…',
    '✨ Almost ready!',
  ]), []);

  const INTERESTS_LIST = useMemo(() => ([
    { label: 'Beaches', emoji: '🏖' }, { label: 'Adventure', emoji: '🏔' },
    { label: 'Food', emoji: '🍜' },    { label: 'Culture', emoji: '🏛' },
    { label: 'Nature', emoji: '🌿' },  { label: 'Shopping', emoji: '🛍' },
    { label: 'Nightlife', emoji: '🎉' },{ label: 'Wellness', emoji: '🧘' },
  ]), []);

  /* ─── Guard: not logged in ─── */
  if (!user) return <AuthScreen onAuthenticated={persistUser} hasGoogleOAuth={hasGoogleOAuth} onGuest={guestLogin} />;

  /* ─── Render ─── */
  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: 'white', fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
        * { -webkit-font-smoothing: antialiased; }
        @keyframes va-spin    { to { transform: rotate(360deg); } }
        @keyframes va-pulse   { 0%,100%{opacity:.35} 50%{opacity:1} }
        @keyframes va-shimmer { from{transform:translateX(-100%)} to{transform:translateX(100%)} }
        @keyframes va-pop     { 0%{transform:scale(1)} 50%{transform:scale(1.15)} 100%{transform:scale(1)} }
        @media (max-width: 960px) {
          .va-dash-grid  { grid-template-columns: 1fr !important; }
          .va-nav        { padding-left: 14px !important; padding-right: 14px !important; flex-wrap: wrap; gap: 10px !important; }
          .va-form-dates { grid-template-columns: 1fr !important; }
          .va-main       { padding-left: 14px !important; padding-right: 14px !important; }
        }
        @media (max-width: 480px) {
          .va-stat-grid   { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            style={{
              position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', zIndex: 2000,
              background: 'rgba(15,23,42,0.96)', border: '1px solid rgba(148,163,184,0.25)',
              color: '#e2e8f0', padding: '13px 24px', borderRadius: 14,
              fontWeight: 700, fontSize: 14, boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
              whiteSpace: 'nowrap', maxWidth: '90vw',
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient background */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', opacity: 0.3, zIndex: 0 }}>
        <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, background: '#6366f1', borderRadius: '50%', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', bottom: -100, right: -100, width: 400, height: 400, background: '#db2777', borderRadius: '50%', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', width: 300, height: 300, background: '#0ea5e9', borderRadius: '50%', filter: 'blur(100px)', transform: 'translate(-50%,-50%)' }} />
      </div>

      {/* Nav */}
      <nav className="va-nav" style={{ position: 'fixed', top: 0, width: '100%', zIndex: 100, padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.06)', boxSizing: 'border-box' }}>
        <div onClick={() => setActiveView('landing')} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: accentGrad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Compass size={22} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: -0.5, ...gradientText }}>VoyageAI</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {user.picture && <img src={user.picture} alt="" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }} />}
            <span style={{ fontSize: 12, fontWeight: 700, color: '#cbd5e1', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</span>
          </div>
          <button type="button" onClick={() => setActiveView('saved')} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 999, color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 12, fontFamily: 'inherit' }}>
            My Trips
          </button>
          <button type="button" onClick={() => setActiveView('form')} style={{ padding: '8px 16px', background: accentGrad, border: 'none', borderRadius: 999, color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 12, fontFamily: 'inherit' }}>
            + New Trip
          </button>
          <button type="button" onClick={logout} title="Log out" style={{ padding: '8px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 12, color: '#fecaca', cursor: 'pointer', display: 'flex' }}>
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="va-main" style={{ paddingTop: 96, paddingBottom: 80, paddingLeft: 24, paddingRight: 24, maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <AnimatePresence mode="wait">

          {/* ── LANDING ── */}
          {activeView === 'landing' && (
            <motion.div key="landing" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} style={{ textAlign: 'center', paddingTop: 48, paddingBottom: 72 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 18px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 999, marginBottom: 28 }}>
                <Sparkles size={13} color="#a78bfa" />
                <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#94a3b8' }}>Intelligent Journey Crafting</span>
              </div>
              <h1 style={{ fontSize: 'clamp(38px, 8vw, 80px)', fontWeight: 900, lineHeight: 1.05, marginBottom: 18, letterSpacing: -2 }}>
                Plan <span style={gradientText}>unforgettable</span><br />journeys with AI.
              </h1>
              <p style={{ fontSize: 17, color: '#94a3b8', maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.65, fontWeight: 500 }}>
                Curated itineraries, live weather, Google Places, and smart trip tools — all in one planner.
              </p>
              <button type="button" onClick={() => setActiveView('form')} style={{ padding: '17px 44px', background: accentGrad, border: 'none', borderRadius: 999, color: 'white', fontSize: 17, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 12, boxShadow: '0 20px 60px rgba(147,51,234,0.4)', marginBottom: 52, fontFamily: 'inherit' }}>
                Start Planning My Trip <ArrowRight size={20} />
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(148px, 1fr))', gap: 12, maxWidth: 660, margin: '0 auto 60px' }}>
                {[
                  { icon: CloudSun, label: 'Live Weather',  color: '#38bdf8' },
                  { icon: MapPin,   label: 'Smart Places',  color: '#f472b6' },
                  { icon: Sparkles, label: 'AI Itinerary',  color: '#a78bfa' },
                  { icon: Wallet,   label: 'Budget Aware',  color: '#fb923c' },
                ].map((f, i) => (
                  <div key={i} style={{ ...glassCard, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <f.icon size={17} color={f.color} />
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{f.label}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18, opacity: 0.8 }}>
                {['Goa', 'Paris', 'Bali'].map((city, i) => (
                  <motion.div key={i} whileHover={{ y: -6 }} onClick={() => { setDestination(city); setActiveView('form'); }} style={{ ...glassCard, cursor: 'pointer', overflow: 'hidden' }}>
                    <div style={{ aspectRatio: '4/3', overflow: 'hidden' }}>
                      <img src={`https://picsum.photos/seed/${city}travel/400/300`} alt={city} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                    </div>
                    <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 17 }}>{city}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>Tap to plan →</div>
                      </div>
                      <ChevronRight size={16} color="#64748b" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── FORM ── */}
          {activeView === 'form' && (
            <motion.div key="form" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ maxWidth: 780, margin: '0 auto', paddingTop: 16 }}>
              <div style={glassCard}>
                <div style={{ padding: 'clamp(24px, 5vw, 48px)' }}>
                  <h2 style={{ fontSize: 'clamp(24px, 5vw, 34px)', fontWeight: 900, marginBottom: 32, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(59,130,246,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Map size={24} color="#60a5fa" />
                    </div>
                    Where are we headed?
                  </h2>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                    {/* Destination */}
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 8 }}>Destination</label>
                      <div style={{ position: 'relative' }}>
                        <MapPin size={17} color="#60a5fa" style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)' }} />
                        <input type="text" placeholder="Paris, Bali, Goa…" value={destination} onChange={(e) => setDestination(e.target.value)}
                          style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '17px 18px 17px 50px', color: 'white', fontSize: 16, fontWeight: 700, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="va-form-dates" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      {[{ label: 'Start Date', val: startDate, set: setStartDate }, { label: 'End Date', val: endDate, set: setEndDate }].map((d) => (
                        <div key={d.label}>
                          <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 8 }}>{d.label}</label>
                          <input type="date" value={d.val} onChange={(e) => d.set(e.target.value)}
                            style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '16px 18px', color: 'white', fontSize: 15, fontWeight: 700, outline: 'none', boxSizing: 'border-box', colorScheme: 'dark', fontFamily: 'inherit' }} />
                        </div>
                      ))}
                    </div>

                    {/* Budget */}
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 10 }}>Budget Tier</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                        {[{ val: 'budget', emoji: '⚡', label: 'Budget', sub: 'Under ₹3k/day' }, { val: 'mid', emoji: '✨', label: 'Mid-range', sub: '₹3k–₹10k/day' }, { val: 'luxury', emoji: '💎', label: 'Luxury', sub: '₹10k+/day' }].map((b) => (
                          <button key={b.val} type="button" onClick={() => setBudget(b.val)}
                            style={{ padding: '16px 10px', borderRadius: 16, border: budget === b.val ? '2px solid #3b82f6' : '1px solid rgba(255,255,255,0.08)', background: budget === b.val ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}>
                            <span style={{ fontSize: 22 }}>{b.emoji}</span>
                            <span>{b.label}</span>
                            <span style={{ fontSize: 9, color: '#64748b', fontWeight: 600 }}>{b.sub}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Travel Style */}
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 10 }}>Travel Style</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {['Solo', 'Friends', 'Family', 'Couple', 'Office'].map((s) => (
                          <button key={s} type="button" onClick={() => setTravelStyle(s.toLowerCase())}
                            style={{ padding: '9px 20px', borderRadius: 999, border: travelStyle === s.toLowerCase() ? '2px solid #ec4899' : '1px solid rgba(255,255,255,0.08)', background: travelStyle === s.toLowerCase() ? 'rgba(236,72,153,0.18)' : 'rgba(255,255,255,0.04)', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 12, fontFamily: 'inherit' }}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Interests */}
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 10 }}>Interests</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {INTERESTS_LIST.map((item) => (
                          <button key={item.label} type="button"
                            onClick={() => setInterests((prev) => prev.includes(item.label) ? prev.filter((x) => x !== item.label) : [...prev, item.label])}
                            style={{ padding: '9px 16px', borderRadius: 999, border: interests.includes(item.label) ? '2px solid #a78bfa' : '1px solid rgba(255,255,255,0.08)', background: interests.includes(item.label) ? 'rgba(167,139,250,0.18)' : 'rgba(255,255,255,0.04)', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: 12, fontFamily: 'inherit' }}>
                            {item.emoji} {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Group */}
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 10 }}>Group</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                        {[{ key: 'adults', label: 'Adults', emoji: '👨', min: 1 }, { key: 'kids', label: 'Kids', emoji: '👧', min: 0 }, { key: 'elders', label: 'Elders', emoji: '👴', min: 0 }].map((g) => (
                          <div key={g.key} style={{ padding: 16, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: 22 }}>{g.emoji}</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{g.label}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                              <button type="button" onClick={() => setGroup((p) => ({ ...p, [g.key]: Math.max(g.min, p[g.key] - 1) }))}
                                style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Minus size={14} />
                              </button>
                              <span style={{ fontSize: 18, fontWeight: 800, minWidth: 22, textAlign: 'center' }}>{group[g.key]}</span>
                              <button type="button" onClick={() => setGroup((p) => ({ ...p, [g.key]: p[g.key] + 1 }))}
                                style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#64748b', marginBottom: 8 }}>Notes (optional)</label>
                      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Vegetarian food, limited walking, special occasions…"
                        style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '14px 18px', color: 'white', fontSize: 14, fontWeight: 500, outline: 'none', resize: 'vertical', minHeight: 88, boxSizing: 'border-box', fontFamily: 'inherit' }} />
                    </div>

                    <button type="button" onClick={() => { setLoadingMode('generate'); generateTrip(); }}
                      disabled={!destination || !startDate || !endDate}
                      style={{ width: '100%', padding: '20px', background: (!destination || !startDate || !endDate) ? 'rgba(255,255,255,0.08)' : accentGrad, border: 'none', borderRadius: 18, color: (!destination || !startDate || !endDate) ? '#475569' : 'white', fontSize: 17, fontWeight: 900, cursor: (!destination || !startDate || !endDate) ? 'not-allowed' : 'pointer', letterSpacing: '0.03em', boxShadow: (!destination || !startDate || !endDate) ? 'none' : '0 20px 60px rgba(147,51,234,0.35)', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <Sparkles size={20} />
                      Generate My Itinerary
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── LOADING ── */}
          {activeView === 'loading' && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '68vh' }}>
              <div style={{ position: 'relative', marginBottom: 36 }}>
                <div style={{ width: 112, height: 112, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.06)', borderTopColor: '#3b82f6', animation: 'va-spin 0.9s linear infinite' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Compass size={40} color="#60a5fa" />
                </div>
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 800, textAlign: 'center', marginBottom: 14, padding: '0 16px' }}>{LOADING_STEPS[loadingStep]}</h2>
              <div style={{ width: 'min(300px, 90vw)', height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                <motion.div style={{ height: '100%', background: accentGrad, borderRadius: 999 }} animate={{ width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%` }} transition={{ duration: 0.5 }} />
              </div>
              <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, width: '100%', maxWidth: 480 }}>
                {[1, 2, 3].map((k) => (
                  <div key={k} style={{ height: 70, borderRadius: 16, background: 'rgba(255,255,255,0.04)', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.07) 50%,transparent 100%)', animation: 'va-shimmer 1.6s ease-in-out infinite', transform: 'translateX(-100%)' }} />
                  </div>
                ))}
              </div>
              <p style={{ marginTop: 20, fontSize: 12, color: '#475569', fontWeight: 600 }}>Slow network? Fallback loads automatically in ~15 s.</p>
            </motion.div>
          )}

          {/* ── DASHBOARD ── */}
          {activeView === 'dashboard' && tripData && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 32, position: 'relative' }}>

              {/* Hero card */}
              <div style={{ ...glassCard, position: 'relative', minHeight: 420, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 'clamp(22px, 4vw, 40px)', overflow: 'hidden' }}>
                <img src={tripData.photos[0]} alt={tripData.destination} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }} loading="lazy" />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #020617 30%, rgba(2,6,23,0.4) 100%)', zIndex: 1 }} />
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                      {tripData.best_season && <span style={{ padding: '5px 13px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', borderRadius: 999, fontSize: 11, fontWeight: 800, border: '1px solid rgba(255,255,255,0.15)' }}>{tripData.best_season}</span>}
                      {tripData.isHoliday && <span style={{ padding: '5px 13px', background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 999, fontSize: 11, fontWeight: 800, color: '#f87171', display: 'flex', alignItems: 'center', gap: 4 }}><Info size={12} /> Holiday period</span>}
                      {tripData.countryInfo && (
                        <span style={{ padding: '5px 13px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', borderRadius: 999, fontSize: 11, fontWeight: 800, border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <img src={tripData.countryInfo.flags.svg} alt="" style={{ width: 18, height: 13, objectFit: 'cover', borderRadius: 2 }} />
                          {tripData.countryInfo.name.common}
                        </span>
                      )}
                    </div>
                    <h1 style={{ fontSize: 'clamp(34px, 7vw, 68px)', fontWeight: 900, lineHeight: 1, marginBottom: 14, letterSpacing: -2 }}>{tripData.destination}</h1>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#cbd5e1', fontWeight: 600 }}><Calendar size={14} color="#60a5fa" />{new Date(tripData.dates.start).toLocaleDateString()} – {new Date(tripData.dates.end).toLocaleDateString()}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#cbd5e1', fontWeight: 600 }}><Users size={14} color="#f472b6" />{tripData.groupStats.adults + tripData.groupStats.kids + tripData.groupStats.elders} travelers</span>
                    </div>
                  </div>
                  {/* Weather widget */}
                  <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 18, textAlign: 'right', minWidth: 110 }}>
                    <div style={{ fontSize: 9, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Current</div>
                    <div style={{ fontSize: 36, fontWeight: 900 }}>{Math.round(tripData.weather.current?.main?.temp ?? tripData.weather.forecast?.daily?.temperature_2m_max?.[0] ?? 28)}°C</div>
                    {tripData.weather.current?.weather?.[0]?.icon && (
                      <img src={`https://openweathermap.org/img/wn/${tripData.weather.current.weather[0].icon}@2x.png`} alt="" style={{ width: 48, height: 48, margin: '0 auto' }} />
                    )}
                    {tripData.weather.sun && (
                      <div style={{ fontSize: 9, fontWeight: 700, color: '#94a3b8', display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4, flexWrap: 'wrap' }}>
                        <span>🌅 {tripData.weather.sun.sunrise}</span>
                        <span>🌇 {tripData.weather.sun.sunset}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="va-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 12 }}>
                {[
                  { label: 'Duration',  val: `${totalDays} days`,     icon: Calendar, color: '#60a5fa', bg: 'rgba(96,165,250,0.14)' },
                  { label: 'Est. Budget', val: formatCurrency(totalDays * tripBudgetPerDay * totalPeople), icon: Wallet, color: '#34d399', bg: 'rgba(52,211,153,0.14)' },
                  { label: 'Travelers', val: `${tripData.groupStats.adults + tripData.groupStats.kids + tripData.groupStats.elders}`, icon: Users, color: '#f472b6', bg: 'rgba(244,114,182,0.14)' },
                  { label: 'Avg Temp',  val: `${Math.round(tripData.weather.forecast?.daily?.temperature_2m_max?.[0] ?? 28)}°C`, icon: Sun, color: '#fb923c', bg: 'rgba(251,146,60,0.14)' },
                ].map((s, i) => (
                  <div key={i} style={{ ...glassCard, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 13, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <s.icon size={19} color={s.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 2 }}>{s.label}</div>
                      <div style={{ fontSize: 16, fontWeight: 800 }}>{s.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Main grid */}
              <div className="va-dash-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 26, alignItems: 'start' }}>

                {/* Left column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 26, minWidth: 0 }}>

                  {/* 7-day weather */}
                  {tripData.weather.forecast?.daily && (
                    <div>
                      <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}><CloudSun size={19} color="#60a5fa" /> 7-Day Forecast</h3>
                      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
                        {tripData.weather.forecast.daily.time.slice(0, 7).map((t, i) => (
                          <div key={i} style={{ minWidth: 88, padding: '16px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, textAlign: 'center', flexShrink: 0 }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>{getDayName(t)}</div>
                            <div style={{ fontSize: 24, marginBottom: 6 }}>{(tripData.weather.forecast.daily.precipitation_sum[i] || 0) > 5 ? '🌧' : '☀️'}</div>
                            <div style={{ fontSize: 17, fontWeight: 800 }}>{Math.round(tripData.weather.forecast.daily.temperature_2m_max[i])}°</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Itinerary */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Sparkles size={19} color="#a78bfa" /> Your Itinerary</h3>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {tripData.itinerary.map((d, i) => (
                          <button type="button" key={i} onClick={() => setActiveDay(i)}
                            style={{ padding: '6px 14px', borderRadius: 999, border: 'none', background: activeDay === i ? accentGrad : 'rgba(255,255,255,0.06)', color: 'white', fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                            Day {d.day}
                          </button>
                        ))}
                      </div>
                    </div>
                    <AnimatePresence mode="wait">
                      {tripData.itinerary[activeDay] && (
                        <motion.div key={activeDay} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                            <div style={{ width: 44, height: 44, borderRadius: '50%', background: accentGrad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 17, flexShrink: 0 }}>
                              {tripData.itinerary[activeDay].day}
                            </div>
                            <div>
                              <div style={{ fontWeight: 800, fontSize: 16 }}>Day {tripData.itinerary[activeDay].day}</div>
                              <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.4 }}>{tripData.itinerary[activeDay].description}</div>
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 14 }}>
                            {Object.entries(tripData.itinerary[activeDay].activities || {}).map(([slot, act], i) => (
                              <motion.div key={i} whileHover={{ y: -4 }} style={{ ...glassCard, padding: 20 }}>
                                <div style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#64748b', marginBottom: 10, display: 'inline-block', padding: '4px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: 999 }}>
                                  {slot === 'morning' ? '🌅 Morning' : slot === 'afternoon' ? '🌞 Afternoon' : '🌆 Evening'}
                                </div>
                                <h5 style={{ fontSize: 15, fontWeight: 800, marginBottom: 6, lineHeight: 1.3 }}>{act.name}</h5>
                                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.55, marginBottom: 12 }}>{act.desc}</p>
                                <div style={{ paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: 14, fontWeight: 800, color: '#60a5fa' }}>₹{act.cost?.toLocaleString?.() ?? act.cost}</div>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Photo highlights */}
                  <div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}><Camera size={19} color="#f472b6" /> Highlights</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {tripData.attractions.slice(0, 6).map((site, i) => {
                        const label = site.name || site;
                        const km    = stableKmFromName(label, String(tripData.id));
                        return (
                          <div key={i} style={{ ...glassCard, display: 'flex', gap: 14, padding: 14 }}>
                            <div style={{ width: 72, height: 72, borderRadius: 12, overflow: 'hidden', flexShrink: 0 }}>
                              <img src={`https://picsum.photos/seed/${encodeURIComponent(label)}${i}/200`} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                            </div>
                            <div>
                              <span style={{ fontSize: 9, fontWeight: 800, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: 4 }}>Must-see</span>
                              <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 4, lineHeight: 1.3 }}>{label}</div>
                              <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={10} />~{km.toFixed(1)} km</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                  {/* Country info */}
                  {tripData.countryInfo && (
                    <div style={{ ...glassCard, padding: 22 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                        <img src={tripData.countryInfo.flags.svg} alt="" style={{ width: 42, height: 28, objectFit: 'cover', borderRadius: 6, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }} />
                        <div>
                          <div style={{ fontWeight: 900, fontSize: 16 }}>{tripData.countryInfo.name.common}</div>
                          <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>{tripData.countryInfo.region}</div>
                        </div>
                      </div>
                      {[
                        { icon: Languages, color: '#60a5fa', label: 'Language', val: Object.values(tripData.countryInfo.languages || {}).join(', ') },
                        { icon: Globe,     color: '#f472b6', label: 'Capital',  val: tripData.countryInfo.capital?.[0] },
                        { icon: Coins,     color: '#fb923c', label: 'Currency', val: Object.values(tripData.countryInfo.currencies || {})[0]?.name },
                      ].map((row, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 13px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, marginBottom: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <row.icon size={13} color={row.color} />
                            <span style={{ fontSize: 9, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{row.label}</span>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, textAlign: 'right', maxWidth: 130 }}>{row.val}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Budget breakdown */}
                  <div style={{ ...glassCard, padding: 22 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      Budget Breakdown <Wallet size={17} color="#34d399" />
                    </h3>
                    {[
                      { label: 'Accommodation', pct: 40, color: '#60a5fa', mult: 0.4 },
                      { label: 'Food & Dining',  pct: 25, color: '#fb923c', mult: 0.25 },
                      { label: 'Transport',      pct: 15, color: '#f472b6', mult: 0.15 },
                      { label: 'Activities',     pct: 20, color: '#a78bfa', mult: 0.2 },
                    ].map((item, i) => (
                      <div key={i} style={{ marginBottom: 13 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 11, fontWeight: 700 }}>
                          <span style={{ color: '#64748b', fontSize: 9, textTransform: 'uppercase' }}>{item.label}</span>
                          <span>{formatCurrency(totalDays * tripBudgetPerDay * totalPeople * item.mult)}</span>
                        </div>
                        <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${item.pct}%` }} transition={{ delay: i * 0.08, duration: 0.7 }} style={{ height: '100%', background: item.color, borderRadius: 999 }} />
                        </div>
                      </div>
                    ))}
                    <div style={{ paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div>
                        <div style={{ fontSize: 9, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Total (est.)</div>
                        <div style={{ fontSize: 24, fontWeight: 900, color: '#60a5fa' }}>{formatCurrency(totalDays * tripBudgetPerDay * totalPeople)}</div>
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>
                        ≈ ${Math.round(totalDays * tripBudgetPerDay * totalPeople * (tripData.rates.USD || 0.012))} USD
                      </div>
                    </div>
                  </div>

                  {/* Checklist */}
                  <div style={{ ...glassCard, padding: 22 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      Trip Checklist <CheckCircle2 size={17} color="#60a5fa" />
                    </h3>
                    <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden', marginBottom: 12 }}>
                      <motion.div animate={{ width: `${(todoItems.filter((i) => i.completed).length / Math.max(todoItems.length, 1)) * 100}%` }} style={{ height: '100%', background: '#3b82f6', borderRadius: 999 }} transition={{ duration: 0.35 }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {todoItems.map((item) => (
                        <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 13px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, cursor: 'pointer' }}>
                          <input type="checkbox" checked={item.completed}
                            onChange={() => setTodoItems((p) => p.map((i) => i.id === item.id ? { ...i, completed: !i.completed } : i))}
                            style={{ width: 15, height: 15, accentColor: '#3b82f6', cursor: 'pointer' }} />
                          <span style={{ fontSize: 12, fontWeight: 600, textDecoration: item.completed ? 'line-through' : 'none', color: item.completed ? '#475569' : 'white', flex: 1 }}>{item.text}</span>
                          <button type="button" onClick={(e) => { e.preventDefault(); setTodoItems((p) => p.filter((i) => i.id !== item.id)); }}
                            style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 4 }}>
                            <Trash2 size={12} />
                          </button>
                        </label>
                      ))}
                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        <input value={newTodo} onChange={(e) => setNewTodo(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter' && newTodo.trim()) { setTodoItems((p) => [...p, { id: Date.now(), text: newTodo.trim(), completed: false }]); setNewTodo(''); } }}
                          placeholder="Add item…"
                          style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '9px 12px', color: 'white', fontSize: 12, outline: 'none', fontFamily: 'inherit' }} />
                        <button type="button"
                          onClick={() => { if (newTodo.trim()) { setTodoItems((p) => [...p, { id: Date.now(), text: newTodo.trim(), completed: false }]); setNewTodo(''); } }}
                          style={{ padding: '9px 14px', background: accentGrad, border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Packing */}
                  {tripData.packing_tips?.length > 0 && (
                    <div style={{ ...glassCard, padding: 20 }}>
                      <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Packing Tips</h3>
                      {tripData.packing_tips.map((tip, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '7px 0', borderBottom: i < tripData.packing_tips.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                          <span style={{ color: '#a78bfa', flexShrink: 0, marginTop: 1 }}>✓</span>
                          <span style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.45 }}>{tip}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action bar */}
              <div style={{ ...glassCard, padding: '18px 22px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
                <motion.button type="button" onClick={saveTrip}
                  animate={savePulse ? { scale: [1, 1.12, 1] } : {}}
                  style={{ padding: '13px 22px', background: accentGrad, border: 'none', borderRadius: 14, color: 'white', fontWeight: 800, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
                  💾 Save Trip
                </motion.button>
                <button type="button" onClick={copyShareLink} style={{ padding: '13px 20px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
                  <Link2 size={15} /> Copy Link
                </button>
                <button type="button" onClick={exportPdf} style={{ padding: '13px 20px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
                  <FileDown size={15} /> Export PDF
                </button>
                <button type="button" onClick={shareWhatsApp} style={{ padding: '13px 20px', background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.25)', borderRadius: 14, color: '#4ade80', fontWeight: 700, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
                  <Share2 size={15} /> WhatsApp
                </button>
                <button type="button" onClick={shareInstagram} style={{ padding: '13px 20px', background: 'rgba(225,48,108,0.1)', border: '1px solid rgba(225,48,108,0.25)', borderRadius: 14, color: '#f472b6', fontWeight: 700, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
                  <Camera size={15} /> Instagram
                </button>
                <button type="button" onClick={() => setActiveView('form')} style={{ padding: '13px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, color: '#94a3b8', fontWeight: 700, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Edit3 size={15} /> Edit Inputs
                </button>
              </div>
            </motion.div>
          )}

          {/* ── SAVED TRIPS ── */}
          {activeView === 'saved' && (
            <motion.div key="saved" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} style={{ paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ fontSize: 'clamp(26px, 5vw, 32px)', fontWeight: 900 }}>My Saved Trips</h2>
                <button type="button" onClick={() => setActiveView('form')} style={{ padding: '11px 22px', background: accentGrad, border: 'none', borderRadius: 14, color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                  + Plan New Trip
                </button>
              </div>

              {savedTrips.length === 0 ? (
                <div style={{ textAlign: 'center', paddingTop: 80 }}>
                  <Compass size={56} color="#1e293b" style={{ margin: '0 auto 16px' }} />
                  <p style={{ color: '#475569', fontWeight: 700, fontSize: 17 }}>No saved trips yet.</p>
                  <button type="button" onClick={() => setActiveView('form')} style={{ marginTop: 18, padding: '13px 30px', background: accentGrad, border: 'none', borderRadius: 14, color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Plan Your First Trip
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 18 }}>
                  {savedTrips.map((trip, i) => (
                    <motion.div key={trip.id || i} whileHover={{ y: -4 }} style={{ ...glassCard, overflow: 'hidden', cursor: 'pointer' }}
                      onClick={() => { setTripData(trip); setActiveView('dashboard'); setActiveDay(0); }}>
                      <div style={{ aspectRatio: '16/9', overflow: 'hidden', position: 'relative' }}>
                        <img src={trip.photos?.[0] || `https://picsum.photos/seed/${trip.destination}/400/225`} alt={trip.destination} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }} />
                        <span style={{ position: 'absolute', top: 10, right: 10, padding: '4px 10px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', borderRadius: 999, fontSize: 10, fontWeight: 800, textTransform: 'capitalize' }}>{trip.budgetTier}</span>
                      </div>
                      <div style={{ padding: '16px 18px' }}>
                        <h3 style={{ fontSize: 19, fontWeight: 900, marginBottom: 6 }}>{trip.destination}</h3>
                        <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#64748b', fontWeight: 600, marginBottom: 14 }}>
                          <span>📅 {new Date(trip.dates.start).toLocaleDateString()}</span>
                          <span>📍 {trip.country}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: '#60a5fa', display: 'flex', alignItems: 'center', gap: 4 }}>
                            Open itinerary <ChevronRight size={13} />
                          </span>
                          <button type="button" onClick={(e) => { e.stopPropagation(); setSavedTrips((p) => p.filter((t) => t.id !== trip.id)); showToast('🗑 Trip removed.'); }}
                            style={{ padding: '7px', background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: 10, color: '#f87171', cursor: 'pointer' }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      <footer style={{ marginTop: 48, borderTop: '1px solid rgba(255,255,255,0.04)', padding: '24px 20px', textAlign: 'center', opacity: 0.3 }}>
        <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.35em', color: '#475569', textTransform: 'uppercase' }}>VoyageAI · 2026</p>
      </footer>
    </div>
  );
}