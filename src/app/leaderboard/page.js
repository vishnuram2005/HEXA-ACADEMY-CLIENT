'use client';

/**
 * Leaderboard Page — Full ranked list with podium.
 * All data fetched from the database via API.
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SidebarLayout from '@/components/ui/SidebarLayout';
import { apiGetLeaderboard } from '@/services/api';

const STUDENT_LINKS = [
    { href: '/dashboard/student', label: 'Dashboard', icon: '📊' },
    { href: '/courses', label: 'Courses', icon: '📚' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/classroom', label: 'Classroom', icon: '🏫' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

const TEACHER_LINKS = [
    { href: '/dashboard/teacher', label: 'Dashboard', icon: '📊' },
    { href: '/classroom', label: 'Classrooms', icon: '🏫' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

const ADMIN_LINKS = [
    { href: '/dashboard/admin', label: 'Dashboard', icon: '📊' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/profile', label: 'Settings', icon: '⚙️' },
];

export default function LeaderboardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [leaderboard, setLeaderboard] = useState([]);
    const [dataLoading, setDataLoading] = useState(true);

    useEffect(() => {
        if (!loading && !user) router.push('/');
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        const fetchLeaderboard = async () => {
            try {
                const res = await apiGetLeaderboard(20);
                setLeaderboard(res.data.leaderboard || []);
            } catch (err) {
                console.error('Failed to fetch leaderboard:', err);
            } finally {
                setDataLoading(false);
            }
        };
        fetchLeaderboard();
    }, [user]);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const top3 = leaderboard.slice(0, 3);

    const podiumColors = [
        { bg: 'from-amber-400 to-yellow-600', ring: 'ring-amber-400/30', icon: '👑', size: 'w-24 h-24 md:w-28 md:h-28', order: 'order-2', height: 'h-32' },
        { bg: 'from-slate-300 to-slate-500', ring: 'ring-slate-400/30', icon: '🥈', size: 'w-20 h-20 md:w-24 md:h-24', order: 'order-1', height: 'h-24' },
        { bg: 'from-amber-600 to-amber-800', ring: 'ring-amber-700/30', icon: '🥉', size: 'w-20 h-20 md:w-24 md:h-24', order: 'order-3', height: 'h-20' },
    ];

    const navLinks = user?.role === 'ADMIN' ? ADMIN_LINKS : (user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS);

    return (
        <SidebarLayout
            links={navLinks}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Leaderboard' }]}
        >
            <div className="space-y-10 max-w-4xl mx-auto">
                {/* Header */}
                <section className="text-center animate-fade-in">
                    <h1 className="text-4xl md:text-5xl font-black mb-3">
                        🏆 <span className="text-gradient">Leaderboard</span>
                    </h1>
                    <p className="text-dark-400 font-medium text-lg">
                        Top learners ranked by XP. Climb the ranks and claim your spot!
                    </p>
                </section>

                {dataLoading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : leaderboard.length === 0 ? (
                    <section className="glass-card text-center py-16">
                        <p className="text-5xl mb-4">🏅</p>
                        <h3 className="text-xl font-bold mb-2">No rankings yet</h3>
                        <p className="text-dark-400">Be the first to earn XP and claim the top spot!</p>
                    </section>
                ) : (
                    <>
                        {/* Podium */}
                        {top3.length >= 3 && (
                            <section className="flex items-end justify-center gap-4 md:gap-8 pt-10 pb-4">
                                {top3.map((entry, i) => {
                                    const config = podiumColors[i];
                                    return (
                                        <div key={entry.id} className={`flex flex-col items-center gap-3 ${config.order} animate-bounce-in`} style={{ animationDelay: `${i * 0.15}s` }}>
                                            <div className={`${config.size} rounded-full bg-gradient-to-br ${config.bg} p-1 ring-4 ${config.ring} shadow-2xl`}>
                                                <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center">
                                                    <span className="text-2xl md:text-3xl font-black">{entry.name.charAt(0)}</span>
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xl">{config.icon}</p>
                                                <p className="font-bold text-sm md:text-base leading-tight max-w-[100px] md:max-w-none">{entry.name}</p>
                                                <p className="text-dark-400 text-xs mt-0.5">{entry.title || 'Newcomer'}</p>
                                                <p className="text-warning font-bold text-sm mt-1">⚡ {(entry.xp || 0).toLocaleString()} XP</p>
                                            </div>
                                            <div className={`w-20 md:w-28 ${config.height} rounded-t-xl bg-gradient-to-t ${config.bg} opacity-30 mt-2`} />
                                        </div>
                                    );
                                })}
                            </section>
                        )}

                        {/* Full Rankings */}
                        <section className="glass-card">
                            <h2 className="text-xl font-bold mb-6">Full Rankings</h2>
                            <div className="space-y-2">
                                {leaderboard.map((entry, i) => {
                                    const isYou = entry.id === user.id;
                                    return (
                                        <div key={entry.id} className="animate-stagger-fade" style={{ '--stagger-index': i }}>
                                            <div className={`flex items-center justify-between p-4 rounded-xl transition-all ${isYou
                                                ? 'bg-primary-500/10 border border-primary-500/30 shadow-lg shadow-primary-500/5'
                                                : 'bg-dark-800/30 border border-dark-700/50 hover:bg-dark-800/50'
                                                }`}>
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${i < 3
                                                        ? 'bg-gradient-to-br from-amber-400 to-yellow-600 text-dark-900'
                                                        : 'bg-dark-700 text-dark-300'
                                                        }`}>
                                                        {i + 1}
                                                    </div>
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isYou
                                                        ? 'bg-gradient-to-br from-primary-400 to-accent-400'
                                                        : 'bg-gradient-to-br from-dark-500 to-dark-700'
                                                        }`}>
                                                        {entry.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold">
                                                            {entry.name}
                                                            {isYou && <span className="text-primary-400 text-xs ml-2">← You</span>}
                                                        </p>
                                                        <p className="text-dark-500 text-xs">{entry.title || 'Newcomer'} • Level {entry.level || 1}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="badge-xp text-[10px]">⚡ {(entry.xp || 0).toLocaleString()} XP</div>
                                                    <div className="badge-level text-[10px] hidden sm:inline-flex">Lv.{entry.level || 1}</div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </>
                )}

                {/* Motivation */}
                <section className="glass-card text-center bg-gradient-to-r from-primary-500/5 to-accent-500/5 border-primary-500/20">
                    <p className="text-4xl mb-3">🔥</p>
                    <h3 className="text-xl font-bold mb-2">Keep climbing!</h3>
                    <p className="text-dark-400 text-sm max-w-md mx-auto">
                        Complete more quizzes, finish courses, and maintain your daily streak to earn XP and rise up the leaderboard.
                    </p>
                </section>
            </div>
        </SidebarLayout>
    );
}
