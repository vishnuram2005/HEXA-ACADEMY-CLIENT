'use client';

/**
 * Shared Navbar Component.
 * Features: nav links, mobile menu, notifications, XP display, user avatar.
 */

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { MOCK_NOTIFICATIONS } from '@/services/mockData';

export default function Navbar() {
    const { user, logout, isDemoMode } = useAuth();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const notifRef = useRef(null);

    const API_HOST = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');
    const resolveAvatarUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('/uploads')) return `${API_HOST}${url}`;
        if (url.startsWith('http')) return url;
        return null;
    };
    const avatarSrc = resolveAvatarUrl(user?.avatarUrl);

    const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

    // Close notification dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    if (!user) return null;

    const navLinks = [
        { href: '/courses', label: 'Courses' },
        { href: '/leaderboard', label: 'Leaderboard' },
        { href: `/dashboard/${user.role.toLowerCase()}`, label: 'Dashboard' },
    ];

    const notifIcons = {
        quiz: '📝',
        achievement: '🏆',
        module: '📚',
        classroom: '💬',
        xp: '⚡',
    };

    return (
        <>
            <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10 backdrop-blur-md sticky top-0 z-50 bg-dark-950/80">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold">H</div>
                        <span className="font-bold text-lg hidden sm:inline-block">HexaAcademy</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-4 text-sm font-medium text-dark-400">
                        {navLinks.map(link => (
                            <Link key={link.href} href={link.href} className="hover:text-white transition-colors">
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* XP Display (Students only) */}
                    {user.role === 'STUDENT' && (
                        <div className="hidden sm:flex items-center gap-2 bg-dark-800/50 border border-dark-700 px-3 py-1.5 rounded-full">
                            <span className="text-warning text-sm">⚡</span>
                            <span className="font-bold text-sm tracking-tight">{user.xp} XP</span>
                        </div>
                    )}

                    {/* Notification Bell */}
                    <div className="relative" ref={notifRef}>
                        <button
                            onClick={() => setNotifOpen(!notifOpen)}
                            className="relative p-2 text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg transition-all"
                            title="Notifications"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            {unreadCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-danger text-[9px] font-bold flex items-center justify-center animate-pulse">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Notification Dropdown */}
                        {notifOpen && (
                            <div className="absolute right-0 top-full mt-2 w-80 glass-card !p-0 overflow-hidden animate-slide-up shadow-2xl shadow-black/30">
                                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                                    <h4 className="font-bold text-sm">Notifications</h4>
                                    <span className="text-primary-400 text-xs font-medium cursor-pointer hover:text-primary-300">Mark all read</span>
                                </div>
                                <div className="max-h-72 overflow-y-auto">
                                    {MOCK_NOTIFICATIONS.map(notif => (
                                        <div
                                            key={notif.id}
                                            className={`flex items-start gap-3 px-4 py-3 hover:bg-dark-800/50 transition-colors cursor-pointer ${!notif.read ? 'bg-primary-500/5' : ''}`}
                                        >
                                            <span className="text-lg mt-0.5">{notifIcons[notif.type] || '📌'}</span>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm leading-snug ${!notif.read ? 'font-semibold' : 'text-dark-300'}`}>
                                                    {notif.message}
                                                </p>
                                                <p className="text-dark-500 text-[10px] mt-1">{notif.time}</p>
                                            </div>
                                            {!notif.read && (
                                                <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0 mt-2" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <div className="px-4 py-2.5 border-t border-white/10 text-center">
                                    <Link href="/profile" className="text-primary-400 text-xs font-semibold hover:text-primary-300" onClick={() => setNotifOpen(false)}>
                                        View All →
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User Info + Avatar */}
                    <Link href="/profile" className="flex items-center gap-3 group">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold leading-tight group-hover:text-primary-400 transition-colors">{user.name}</p>
                            <p className="text-[10px] text-dark-500 uppercase tracking-wider">{user.role}</p>
                        </div>

                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 p-[2px]">
                            <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center overflow-hidden">
                                {avatarSrc ? (
                                    <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="font-bold text-sm">{user.name.charAt(0)}</span>
                                )}
                            </div>
                        </div>
                    </Link>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        className="hidden sm:block p-2 text-dark-400 hover:text-danger hover:bg-danger/10 rounded-lg transition-all"
                        title="Sign out"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>

                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="md:hidden p-2 text-dark-400 hover:text-white rounded-lg transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {mobileOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </nav>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="md:hidden border-b border-white/10 bg-dark-950/95 backdrop-blur-lg animate-slide-up">
                    <div className="px-6 py-4 space-y-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className="block py-3 px-4 rounded-xl text-dark-300 hover:text-white hover:bg-dark-800/50 font-medium transition-all"
                            >
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            href="/profile"
                            onClick={() => setMobileOpen(false)}
                            className="block py-3 px-4 rounded-xl text-dark-300 hover:text-white hover:bg-dark-800/50 font-medium transition-all"
                        >
                            Profile
                        </Link>
                        <button
                            onClick={() => { setMobileOpen(false); handleLogout(); }}
                            className="w-full text-left py-3 px-4 rounded-xl text-danger hover:bg-danger/10 font-medium transition-all"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
