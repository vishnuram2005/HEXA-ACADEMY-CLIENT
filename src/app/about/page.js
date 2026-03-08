'use client';

import LandingNavbar from '@/components/ui/LandingNavbar';
import Footer from '@/components/ui/Footer';
import { useState, useEffect, useRef } from 'react';

export default function AboutPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <LandingNavbar />

            <main className="flex-1">
                {/* About Hero */}
                <section className="px-6 py-20 max-w-7xl mx-auto w-full text-center">
                    <div className="badge-level mb-6 py-1.5 px-4 inline-flex">✨ Our Mission</div>
                    <h1 className="text-5xl md:text-6xl font-black mb-8">
                        Revolutionizing STEM <span className="text-gradient">Education</span>
                    </h1>
                    <p className="text-xl text-dark-300 mb-10 leading-relaxed max-w-3xl mx-auto">
                        HexaAcademy was built on the belief that learning complex subjects like Physics, Math, and Chemistry
                        should be as engaging as playing your favorite game. We combine deep pedagogical insights with
                        modern gamification to help students excel.
                    </p>
                </section>

                {/* ═══════════════════ Features Grid ═══════════════════ */}
                <section className="px-6 py-20 max-w-7xl mx-auto w-full">
                    <div className="text-center mb-14">
                        <h2 className="text-4xl font-black mb-4">
                            Everything you need to <span className="text-gradient">excel</span>
                        </h2>
                        <p className="text-dark-400 text-lg max-w-2xl mx-auto">
                            A complete platform designed to make STEM learning addictive, engaging, and effective.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            {
                                icon: '📝', title: 'Interactive Quizzes',
                                desc: 'Timed, adaptive quizzes with instant feedback, explanations, and XP rewards for every correct answer.',
                                color: 'primary',
                            },
                            {
                                icon: '🏆', title: 'XP & Achievements',
                                desc: 'Earn experience points, level up your rank, and unlock rare badges that showcase your mastery.',
                                color: 'accent',
                            },
                            {
                                icon: '🏫', title: 'Live Classrooms',
                                desc: 'Join teacher-created classrooms, participate in discussions, and track assignments in real-time.',
                                color: 'success',
                            },
                            {
                                icon: '📊', title: 'Progress Analytics',
                                desc: 'Visualize your learning journey with skill radar charts, streak tracking, and weekly XP graphs.',
                                color: 'warning',
                            },
                            {
                                icon: '🥇', title: 'Leaderboards',
                                desc: 'Compete with classmates and see your global rank. Climb the podium with consistent effort.',
                                color: 'primary',
                            },
                            {
                                icon: '📱', title: 'Offline Ready',
                                desc: 'Download courses for offline study. Service worker caches ensure learning never stops.',
                                color: 'accent',
                            },
                        ].map((feature, i) => {
                            const colorMap = {
                                primary: 'bg-primary-500/10 border-primary-500/20 hover:border-primary-500/40',
                                accent: 'bg-accent-500/10 border-accent-500/20 hover:border-accent-500/40',
                                success: 'bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40',
                                warning: 'bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40',
                            };
                            const iconBg = {
                                primary: 'bg-primary-500/20', accent: 'bg-accent-500/20',
                                success: 'bg-emerald-500/20', warning: 'bg-amber-500/20',
                            };
                            return (
                                <div
                                    key={i}
                                    className={`glass-card feature-card-glow animate-stagger-fade ${colorMap[feature.color]}`}
                                    style={{ '--stagger-index': i }}
                                >
                                    <div className={`w-14 h-14 rounded-2xl ${iconBg[feature.color]} flex items-center justify-center text-3xl mb-5`}>
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                                    <p className="text-dark-400 text-sm leading-relaxed">{feature.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* ═══════════════════ Stats Counter ═══════════════════ */}
                <StatsCounterSection />

                {/* ═══════════════════ How It Works ═══════════════════ */}
                <section className="px-6 py-20 max-w-5xl mx-auto w-full">
                    <div className="text-center mb-14">
                        <h2 className="text-4xl font-black mb-4">
                            How it <span className="text-gradient">works</span>
                        </h2>
                        <p className="text-dark-400 text-lg">Three simple steps to start your learning journey.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { step: 1, title: 'Create Account', desc: 'Sign up in seconds with Google OAuth or email. Pick your role and subjects.', icon: '🔐' },
                            { step: 2, title: 'Take Courses', desc: 'Browse interactive modules, watch explanations, and complete quizzes to earn XP.', icon: '📚' },
                            { step: 3, title: 'Level Up', desc: 'Climb the leaderboard, unlock achievements, and master every STEM subject.', icon: '🚀' },
                        ].map((item, i) => (
                            <div key={i} className="relative text-center animate-stagger-fade" style={{ '--stagger-index': i }}>
                                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-primary-500/20 flex items-center justify-center text-4xl mx-auto mb-6 hover:scale-110 transition-transform">
                                    {item.icon}
                                </div>
                                <div className="absolute -top-2 -right-2 md:right-auto md:left-1/2 md:-translate-x-1/2 md:-top-3 w-7 h-7 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-xs font-bold shadow-lg">
                                    {item.step}
                                </div>
                                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                                <p className="text-dark-400 text-sm leading-relaxed max-w-xs mx-auto">{item.desc}</p>
                                {i < 2 && <div className="step-connector" />}
                            </div>
                        ))}
                    </div>
                </section>

                {/* ═══════════════════ Testimonials ═══════════════════ */}
                <section className="px-6 py-20 max-w-7xl mx-auto w-full">
                    <div className="text-center mb-14">
                        <h2 className="text-4xl font-black mb-4">
                            Loved by <span className="text-gradient">students</span>
                        </h2>
                        <p className="text-dark-400 text-lg">See what our community has to say.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            {
                                name: 'Emma Wilson', title: 'Grade 10 — Physics',
                                quote: 'HexaAcademy turned physics from my worst subject into my favorite. The XP system is incredibly motivating!',
                                avatar: 'E', level: 12,
                            },
                            {
                                name: 'Liam Chen', title: 'Grade 11 — Math & CS',
                                quote: 'I love competing on the leaderboard. The quizzes are challenging but the explanations help me learn so much faster.',
                                avatar: 'L', level: 10,
                            },
                            {
                                name: 'Dr. Sarah Smith', title: 'Teacher — Physics',
                                quote: 'As a teacher, the classroom tools are a game-changer. I can see student progress in real-time and adapt my lessons.',
                                avatar: 'S', level: 15,
                            },
                        ].map((testimonial, i) => (
                            <div
                                key={i}
                                className="testimonial-card animate-stagger-fade"
                                style={{ '--stagger-index': i }}
                            >
                                <p className="text-dark-300 text-sm leading-relaxed mb-6 relative z-10 pt-6">
                                    {testimonial.quote}
                                </p>
                                <div className="flex items-center gap-3 border-t border-white/5 pt-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center font-bold text-sm">
                                        {testimonial.avatar}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm">{testimonial.name}</p>
                                        <p className="text-dark-500 text-xs">{testimonial.title} • Level {testimonial.level}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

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
