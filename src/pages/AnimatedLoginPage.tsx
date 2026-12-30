import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import '@/styles/animated-login.css';

export function AnimatedLoginPage({ defaultMode = 'login' }: { defaultMode?: 'login' | 'signup' }) {
  const { login, register, addToast, isDemoMode } = useApp();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<'login' | 'signup'>(defaultMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Interactive HTML5 canvas particle constellation (from reference script.js)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const mouse = { x: null as number | null, y: null as number | null, radius: 120 };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const count = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 90);
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.8 + 0.4,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.5 + 0.15,
      hue: Math.random() > 0.5 ? 260 : 190,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0 && dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.x -= (dx / dist) * force * 1.5;
            p.y -= (dy / dist) * force * 1.5;
          }
        }
        if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
          p.x = Math.random() * canvas.width;
          p.y = Math.random() * canvas.height;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${p.opacity})`;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            const op = (1 - dist / 110) * 0.25;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(167, 139, 250, ${op})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (mode === 'login') {
      const res = await login(email, password);
      if (!res.ok) {
        setLoading(false);
        setError(res.error || 'Invalid email or password.');
        return;
      }
      setLoading(false);
      setSuccess(true);
      addToast('Welcome back to Clarity!');
      setTimeout(() => navigate('/dashboard'), 900);
    } else {
      if (fullName.trim().length < 2) {
        setLoading(false);
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setLoading(false);
        setError('Password must be at least 6 characters.');
        return;
      }
      const res = await register(fullName, email, password);
      if (!res.ok) {
        setLoading(false);
        setError(res.error || 'Registration failed.');
        return;
      }
      setLoading(false);
      setSuccess(true);
      addToast('Account created!');
      setTimeout(() => navigate('/setup'), 900);
    }
  };

  return (
    <div className="al-root">
      {/* Animated Background */}
      <div className="al-bg">
        <div className="al-orb al-orb-1" />
        <div className="al-orb al-orb-2" />
        <div className="al-orb al-orb-3" />
        <div className="al-grid" />
        <canvas ref={canvasRef} className="al-particles" />
      </div>

      {/* Login Card */}
      <div className="al-container">
        <div className={`al-card ${success ? 'al-success-glow' : ''}`}>
          <div className="al-card-glow" />

          <div className="al-logo">
            <div className="al-logo-icon">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" stroke="url(#clarityGrad)" strokeWidth="2" />
                <path
                  d="M12 20c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8"
                  stroke="url(#clarityGrad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="20" cy="20" r="3" fill="url(#clarityGrad)" />
                <defs>
                  <linearGradient id="clarityGrad" x1="0" y1="0" x2="40" y2="40">
                    <stop stopColor="#a78bfa" />
                    <stop offset="1" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
            <p>
              {mode === 'login'
                ? 'Sign in to continue to Clarity'
                : 'Start tracking your student budget'}
            </p>
          </div>

          {error && <div className="al-error">{error}</div>}
          {isDemoMode && mode === 'login' && !error && (
            <div className="al-error" style={{ background: 'rgba(245, 158, 11, 0.12)', borderColor: 'rgba(245, 158, 11, 0.3)', color: '#fcd34d' }}>
              Local mode active — click &ldquo;Create one&rdquo; below to register first.
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">
            {mode === 'signup' && (
              <div className="al-field">
                <label htmlFor="al-name">Full Name</label>
                <div className="al-input-wrap">
                  <svg className="al-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                  <input
                    id="al-name"
                    type="text"
                    placeholder="Aarav Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                  <span className="al-focus-line" />
                </div>
              </div>
            )}

            <div className="al-field">
              <label htmlFor="al-email">Email</label>
              <div className="al-input-wrap">
                <svg className="al-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M4 6h16v12H4z" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                <input
                  id="al-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <span className="al-focus-line" />
              </div>
            </div>

            <div className="al-field">
              <label htmlFor="al-password">Password</label>
              <div className="al-input-wrap">
                <svg className="al-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                <input
                  id="al-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="al-toggle-pass"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
                <span className="al-focus-line" />
              </div>
            </div>

            {mode === 'login' && (
              <div className="al-row">
                <label className="al-remember">
                  <input type="checkbox" defaultChecked />
                  <span className="al-checkmark" />
                  Remember me
                </label>
                <Link to="/forgot-password" className="al-forgot">
                  Forgot password?
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || success}
              className={`al-btn ${success ? 'al-success' : ''}`}
            >
              {loading ? (
                <span className="al-loader">
                  <span />
                  <span />
                  <span />
                </span>
              ) : success ? (
                <span>Welcome!</span>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="al-divider">
            <span>or continue with</span>
          </div>

          <div className="al-socials">
            <button type="button" className="al-social" title="Google" onClick={() => addToast('Connect Supabase OAuth for Google sign-in.', 'info')}>
              <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.8-4.2 2.8-7.2 0-.7-.1-1.3-.2-1.9H12z" /><path fill="#34A853" d="M5.3 14.3l-.8.6-2.5 1.9C3.7 19.5 7.6 22 12 22c2.7 0 5-1 6.6-2.6l-3.1-2.4c-.9.6-2 1-3.5 1-2.7 0-5-1.8-5.8-4.3z" /><path fill="#FBBC05" d="M5.3 9.7c-.2.6-.3 1.2-.3 1.9s.1 1.3.3 1.9l-3.3 2.5C1.3 14.6 1 13.3 1 12s.3-2.6.7-3.7l3.6 1.4z" /><path fill="#4285F4" d="M12 5.4c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.3 14.7 1.4 12 1.4 7.6 1.4 3.7 3.9 2 7.8l3.3 2.5C6 7.2 8.3 5.4 12 5.4z" /></svg>
            </button>
            <button type="button" className="al-social" title="GitHub" onClick={() => addToast('Connect Supabase OAuth for GitHub sign-in.', 'info')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.7 1 .8-.2 1.6-.3 2.4-.3s1.6.1 2.4.3c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.5.1 2.7.6.7 1 1.6 1 2.7 0 3.8-2.3 4.6-4.6 4.9.4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5C19.1 20.2 22 16.4 22 12c0-5.5-4.5-10-10-10z" /></svg>
            </button>
            <button type="button" className="al-social" title="Apple" onClick={() => addToast('Connect Supabase OAuth for Apple sign-in.', 'info')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.3c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8s-1.6-.7-2.7-.7c-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.3 1 8.4.7 1 1.5 2.2 2.6 2.1 1 0 1.4-.7 2.7-.7s1.6.7 2.7.7c1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.1-2.4-.1 0-2.1-.8-2.2-3.2zM14.5 6.2c.6-.7 1-1.7.9-2.7-1 .1-2.1.6-2.7 1.4-.6.7-1.1 1.7-.9 2.7 1 0 2-.6 2.7-1.4z" /></svg>
            </button>
          </div>

          <p className="al-signup">
            {mode === 'login' ? (
              <>
                Don’t have an account?{' '}
                <button type="button" onClick={() => { setMode('signup'); setError(''); }}>
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => { setMode('login'); setError(''); }}>
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
