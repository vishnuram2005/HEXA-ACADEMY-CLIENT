'use client';

/**
 * Landing Page — Hero + Features Grid + Stats + How It Works + Testimonials + Footer.
 */

import { useAuth } from '@/context/AuthContext';
import LoginForm from '@/components/auth/LoginForm';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import Footer from '@/components/ui/Footer';
import LandingNavbar from '@/components/ui/LandingNavbar';

export default function Home() {
  const { user, login, loading, isDemoMode, switchRole } = useAuth();
  const router = useRouter();
  const [authMode, setAuthMode] = useState('login');

  useEffect(() => {
    if (user && !loading) {
      router.push(`/dashboard/${user.role.toLowerCase()}`);
    }
  }, [user, loading, router]);

  const handleGetStarted = () => {
    setAuthMode('signup');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-400 font-medium">Initializing HexaAcademy...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <LandingNavbar onGetStarted={handleGetStarted} />

      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-7xl w-full grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Hero text */}
          <div className="animate-fade-in">
            <div className="badge-level mb-6 py-1.5 px-4 inline-flex">🚀 Gamified STEM Learning</div>
            <h1 className="text-5xl md:text-7xl font-black leading-[1.1] mb-8">
              Level up your{' '}
              <span className="bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent italic">
                future
              </span>
            </h1>
            <p className="text-xl text-dark-300 mb-10 leading-relaxed max-w-lg">
              Earn XP, unlock rare achievements, and dominate the leaderboard while mastering Physics, Math, and Chemistry.
              <span className="text-success font-semibold block mt-4">Offline access included for focus mode.</span>
            </p>

            <div className="flex flex-wrap gap-8 text-sm font-semibold text-dark-400">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-xs font-bold">1</div>
                Interactive Quizzes
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-accent-500/20 flex items-center justify-center text-accent-400 text-xs font-bold">2</div>
                XP & Titles
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-success/20 flex items-center justify-center text-success text-xs font-bold">3</div>
                Live Classrooms
              </div>
            </div>
          </div>

          {/* Right: Login/Demo Picker */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 to-accent-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>

            {isDemoMode ? (
              <div className="glass-card relative p-10 space-y-8 animate-slide-up">
                <div className="text-center">
                  <h2 className="text-3xl font-bold mb-2">Get Started</h2>
                  <p className="text-dark-400">Select a portal to enter the academy</p>
                </div>

                <div className="grid gap-4">
                  <button
                    onClick={() => switchRole('STUDENT')}
                    className="flex items-center justify-between p-5 bg-dark-800/50 hover:bg-primary-500/10 border border-dark-600 hover:border-primary-500/50 rounded-2xl transition-all duration-300 group/btn"
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center text-2xl group-hover/btn:scale-110 transition-transform">🎓</div>
                      <div>
                        <p className="font-bold text-lg">Student Portal</p>
                        <p className="text-xs text-dark-400">Courses, Quizzes, XP</p>
                      </div>
                    </div>
                    <span className="text-primary-500 text-xl font-bold opacity-0 group-hover/btn:opacity-100 transition-opacity">→</span>
                  </button>

                  <button
                    onClick={() => switchRole('TEACHER')}
                    className="flex items-center justify-between p-5 bg-dark-800/50 hover:bg-accent-500/10 border border-dark-600 hover:border-accent-500/50 rounded-2xl transition-all duration-300 group/btn"
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className="w-12 h-12 rounded-xl bg-accent-500/20 flex items-center justify-center text-2xl group-hover/btn:scale-110 transition-transform">👩‍🏫</div>
                      <div>
                        <p className="font-bold text-lg">Teacher Dashboard</p>
                        <p className="text-xs text-dark-400">Classrooms, Grades, Rosters</p>
                      </div>
                    </div>
                    <span className="text-accent-500 text-xl font-bold opacity-0 group-hover/btn:opacity-100 transition-opacity">→</span>
                  </button>

                  <button
                    onClick={() => switchRole('ADMIN')}
                    className="flex items-center justify-between p-5 bg-dark-800/50 hover:bg-danger/10 border border-dark-600 hover:border-danger/50 rounded-2xl transition-all duration-300 group/btn text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-danger/20 flex items-center justify-center text-2xl group-hover/btn:scale-110 transition-transform">⚖️</div>
                      <div>
                        <p className="font-bold text-lg">Platform Admin</p>
                        <p className="text-xs text-dark-400">Global Stats, User Management</p>
                      </div>
                    </div>
                    <span className="text-danger-500 text-xl font-bold opacity-0 group-hover/btn:opacity-100 transition-opacity">→</span>
                  </button>
                </div>

                <p className="text-center text-[10px] text-dark-500 uppercase tracking-widest font-bold">
                  Demo Experience Powered by Mock Data
                </p>
              </div>
            ) : (
              <LoginForm onSuccess={() => { }} initialMode={authMode} />
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════ Stats Counter ═══════════════════ */}
      <StatsCounterSection />

      {/* ═══════════════════ CTA ═══════════════════ */}
      <section className="px-6 py-16 max-w-4xl mx-auto w-full text-center">
        <div className="glass-card bg-gradient-to-r from-primary-500/10 to-accent-500/10 border-primary-500/20 py-16 px-8">
          <h2 className="text-4xl font-black mb-4">Ready to start learning?</h2>
          <p className="text-dark-400 text-lg mb-8 max-w-lg mx-auto">
            Join thousands of students earning XP and mastering STEM subjects every day.
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="btn-primary text-lg px-10 py-4"
          >
            🚀 Get Started Free
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}


/* ── Stats Counter Section (uses IntersectionObserver for animation) ── */
function StatsCounterSection() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const stats = [
    { value: '5,000+', label: 'Students', icon: '👥', color: 'text-primary-400' },
    { value: '50+', label: 'Courses', icon: '📚', color: 'text-accent-400' },
    { value: '10,000+', label: 'Quizzes Taken', icon: '📝', color: 'text-warning' },
    { value: '98%', label: 'Satisfaction', icon: '⭐', color: 'text-success' },
  ];

  return (
    <section ref={ref} className="px-6 py-16 border-y border-white/5">
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`text-center ${visible ? 'animate-count-up' : 'opacity-0'}`}
            style={{ animationDelay: `${i * 0.15}s` }}
          >
            <span className="text-3xl mb-2 block">{stat.icon}</span>
            <p className={`text-4xl md:text-5xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-dark-400 text-sm font-medium mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
