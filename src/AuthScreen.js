import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Mail, Lock, User, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import GoogleLoginButton from './GoogleLoginButton';

/* ─── Tokens ─── */
const C = {
  bg: '#030712',
  surface: 'rgba(255,255,255,0.04)',
  surfaceHover: 'rgba(255,255,255,0.08)',
  border: 'rgba(255,255,255,0.08)',
  borderFocus: 'rgba(139,92,246,0.6)',
  text: '#f8fafc',
  muted: '#64748b',
  accent: '#8b5cf6',
  accentGrad: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 50%, #ec4899 100%)',
  danger: '#f87171',
  success: '#34d399',
};

const TRAVEL_QUOTES = [
  'Your next adventure starts here.',
  'The world is too big to stay in one place.',
  'Plan smart. Travel far.',
  'Every destination has a story.',
];

/* ─── Input ─── */
function FloatingInput({ icon: Icon, label, type = 'text', value, onChange, autoComplete, rightNode }) {
  const [focused, setFocused] = useState(false);
  const raised = focused || value.length > 0;

  return (
    <div style={{ position: 'relative', marginBottom: 4 }}>
      <div
        style={{
          position: 'relative',
          borderRadius: 14,
          border: `1.5px solid ${focused ? C.borderFocus : C.border}`,
          background: focused ? 'rgba(139,92,246,0.06)' : C.surface,
          transition: 'border-color 0.2s, background 0.2s',
          overflow: 'hidden',
        }}
      >
        {/* floating label */}
        <label
          style={{
            position: 'absolute',
            left: 46,
            top: raised ? 8 : '50%',
            transform: raised ? 'none' : 'translateY(-50%)',
            fontSize: raised ? 10 : 15,
            fontWeight: raised ? 700 : 500,
            color: focused ? C.accent : C.muted,
            letterSpacing: raised ? '0.08em' : 0,
            textTransform: raised ? 'uppercase' : 'none',
            transition: 'all 0.2s cubic-bezier(0.4,0,0.2,1)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          {label}
        </label>
        <Icon
          size={16}
          color={focused ? C.accent : C.muted}
          style={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            transition: 'color 0.2s',
            flexShrink: 0,
          }}
        />
        <input
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoComplete={autoComplete}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: raised ? '26px 44px 10px 46px' : '18px 44px 18px 46px',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: C.text,
            fontSize: 15,
            fontWeight: 600,
            fontFamily: 'inherit',
            transition: 'padding 0.2s',
          }}
        />
        {rightNode && (
          <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}>
            {rightNode}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Google button placeholder (uses existing GoogleLoginButton) ─── */
function GoogleBtn({ onProfile }) {
  return (
    <div style={{ width: '100%' }}>
      <GoogleLoginButton onProfile={onProfile} />
    </div>
  );
}

/* ─── Ambient orbs ─── */
function Orbs() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {[
        { w: 480, h: 480, top: '-15%', left: '-10%', color: '#4f46e5', blur: 120, opacity: 0.18 },
        { w: 360, h: 360, bottom: '-10%', right: '-8%', color: '#be185d', blur: 100, opacity: 0.16 },
        { w: 260, h: 260, top: '38%', right: '15%', color: '#0891b2', blur: 90, opacity: 0.12 },
        { w: 200, h: 200, top: '60%', left: '5%', color: '#7c3aed', blur: 70, opacity: 0.1 },
      ].map((o, i) => (
        <motion.div
          key={i}
          animate={{ scale: [1, 1.12, 1], opacity: [o.opacity, o.opacity * 1.4, o.opacity] }}
          transition={{ duration: 6 + i * 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            width: o.w,
            height: o.h,
            top: o.top,
            bottom: o.bottom,
            left: o.left,
            right: o.right,
            background: o.color,
            borderRadius: '50%',
            filter: `blur(${o.blur}px)`,
          }}
        />
      ))}
      {/* subtle grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)`,
        backgroundSize: '64px 64px',
      }} />
    </div>
  );
}

/* ─── Rotating quote ─── */
function QuoteCarousel() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % TRAVEL_QUOTES.length), 3200);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ height: 24, overflow: 'hidden', position: 'relative' }}>
      <AnimatePresence mode="wait">
        <motion.p
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4 }}
          style={{ margin: 0, color: C.muted, fontSize: 13, fontWeight: 500, fontStyle: 'italic' }}
        >
          {TRAVEL_QUOTES[idx]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/* ─── Main ─── */
export default function AuthScreen({ onAuthenticated, hasGoogleOAuth, onGuest }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (m) => { setMode(m); setError(''); };

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    if (mode === 'signup' && !name.trim()) { setError('Please enter your name.'); return; }
    if (mode === 'signup' && password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600)); // brief loading feel
    const sub = `email_${email.toLowerCase().replace(/[^a-z0-9@._+-]+/g, '_')}`;
    onAuthenticated({
      sub,
      email: email.trim().toLowerCase(),
      name: name.trim() || email.split('@')[0],
      picture: null,
      provider: 'email',
    });
    setLoading(false);
  };

  const eyeBtn = (
    <button
      type="button"
      onClick={() => setShowPw((p) => !p)}
      style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, display: 'flex', padding: 4 }}
      aria-label={showPw ? 'Hide password' : 'Show password'}
    >
      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
        fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
        * { -webkit-font-smoothing: antialiased; }
        @keyframes auth-spin { to { transform: rotate(360deg); } }
        @media (max-width: 480px) {
          .auth-card { padding: 24px 18px !important; }
          .auth-hero { display: none !important; }
        }
      `}</style>

      <Orbs />

      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}
      >
        {/* ── Logo & headline ── */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 280, damping: 20 }}
            style={{
              width: 64,
              height: 64,
              margin: '0 auto 20px',
              borderRadius: 20,
              background: C.accentGrad,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 20px 60px rgba(139,92,246,0.45)',
            }}
          >
            <Compass size={32} color="white" />
          </motion.div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 14, padding: '5px 14px', background: 'rgba(139,92,246,0.12)', borderRadius: 999, border: '1px solid rgba(139,92,246,0.25)' }}>
            <Sparkles size={12} color={C.accent} />
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.22em', color: C.accent, textTransform: 'uppercase' }}>AI Travel Planner</span>
          </div>

          <h1 style={{ fontSize: 'clamp(26px, 6vw, 32px)', fontWeight: 900, letterSpacing: -0.8, margin: '0 0 8px', lineHeight: 1.15 }}>
            {mode === 'login' ? 'Welcome back' : 'Start exploring'}
          </h1>
          <QuoteCarousel />
        </div>

        {/* ── Card ── */}
        <motion.div
          className="auth-card"
          layout
          style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: 24,
            padding: '32px 30px 28px',
            boxShadow: '0 32px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          {/* Tab switcher */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 6,
              padding: 5,
              background: 'rgba(0,0,0,0.4)',
              borderRadius: 16,
              border: `1px solid ${C.border}`,
              marginBottom: 28,
            }}
          >
            {[['login', 'Log in'], ['signup', 'Sign up']].map(([m, label]) => (
              <motion.button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '11px 8px',
                  borderRadius: 12,
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 800,
                  fontSize: 13,
                  fontFamily: 'inherit',
                  background: mode === m ? C.accentGrad : 'transparent',
                  color: mode === m ? 'white' : C.muted,
                  transition: 'color 0.2s',
                  letterSpacing: '0.02em',
                  boxShadow: mode === m ? '0 4px 20px rgba(139,92,246,0.3)' : 'none',
                }}
              >
                {label}
              </motion.button>
            ))}
          </div>

          {/* Google Sign-In */}
          {hasGoogleOAuth && (
            <motion.div layout style={{ marginBottom: 20 }}>
              <GoogleBtn onProfile={onAuthenticated} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 4px', color: C.muted, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em' }}>
                <span style={{ flex: 1, height: 1, background: C.border }} />
                OR CONTINUE WITH EMAIL
                <span style={{ flex: 1, height: 1, background: C.border }} />
              </div>
            </motion.div>
          )}

          {/* Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <AnimatePresence initial={false}>
              {mode === 'signup' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginBottom: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: 'hidden' }}
                >
                  <FloatingInput
                    icon={User}
                    label="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <FloatingInput
              icon={Mail}
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <FloatingInput
              icon={Lock}
              label="Password"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              rightNode={eyeBtn}
            />

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{ margin: 0, color: C.danger, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  ⚠ {error}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.01 }}
              whileTap={{ scale: loading ? 1 : 0.99 }}
              style={{
                marginTop: 6,
                padding: '17px 20px',
                borderRadius: 14,
                border: 'none',
                fontWeight: 900,
                fontSize: 15,
                fontFamily: 'inherit',
                letterSpacing: '0.04em',
                color: 'white',
                cursor: loading ? 'wait' : 'pointer',
                background: loading ? 'rgba(139,92,246,0.4)' : C.accentGrad,
                boxShadow: loading ? 'none' : '0 16px 48px rgba(139,92,246,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                transition: 'box-shadow 0.2s, background 0.2s',
              }}
            >
              {loading ? (
                <>
                  <span style={{ width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'auth-spin 0.7s linear infinite', display: 'inline-block' }} />
                  {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Log in' : 'Create account'}
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </div>

          {/* Guest CTA */}
          <div style={{ marginTop: 22, textAlign: 'center' }}>
            <button
              type="button"
              onClick={onGuest}
              style={{
                background: 'none',
                border: 'none',
                color: C.muted,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
                padding: '8px 16px',
                borderRadius: 8,
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#94a3b8')}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.muted)}
            >
              Continue as guest →
            </button>
          </div>
        </motion.div>

        {/* Fine print */}
        <p style={{ marginTop: 20, fontSize: 11, color: '#334155', lineHeight: 1.6, textAlign: 'center' }}>
          Email sign-in stores your profile locally (demo mode).
          {!hasGoogleOAuth && ' Add REACT_APP_GOOGLE_CLIENT_ID for Google sign-in.'}
        </p>
      </motion.div>
    </div>
  );
}