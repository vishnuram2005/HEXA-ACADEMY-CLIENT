'use client';

/**
 * SidebarLayout — reusable layout with collapsible sidebar + main content area.
 * Provides role-aware navigation links, quick stats, and responsive sidebar.
 *
 * Props:
 *   - children: main content
 *   - links: [{ href, label, icon, active? }]
 *   - breadcrumbs: [{ label, href? }] — passed to header
 *   - stats: [{ label, value, color? }]
 */

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Breadcrumbs from './Breadcrumbs';
import Footer from './Footer';

export default function SidebarLayout({ children, links = [], breadcrumbs = [], stats = [] }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-dark-950 flex flex-col">
            {/* Mobile Sidebar Toggle */}
            <div className="lg:hidden fixed bottom-6 left-6 z-50">
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 shadow-lg shadow-primary-500/30 flex items-center justify-center text-white hover:scale-105 transition-transform"
                    aria-label="Toggle sidebar"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {sidebarOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <div className="flex flex-1">
                {/* Sidebar */}
                <aside className={`
                    fixed top-0 left-0 h-full w-64 bg-dark-900/95 backdrop-blur-xl border-r border-white/5 z-40
                    transform transition-transform duration-300 ease-out
                    lg:sticky lg:top-0 lg:translate-x-0 lg:h-screen
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                `}>
                    <div className="flex flex-col h-full p-5 overflow-y-auto">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2 mb-8 group" onClick={() => setSidebarOpen(false)}>
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold text-sm group-hover:scale-105 transition-transform">
                                H
                            </div>
                            <span className="font-bold text-lg">HexaAcademy</span>
                        </Link>

                        {/* Navigation Links */}
                        <nav className="space-y-1 flex-1">
                            {links.map((link) => {
                                const isActive = link.active ?? pathname === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                                            ? 'bg-primary-500/15 text-primary-400 border border-primary-500/20 shadow-lg shadow-primary-500/5'
                                            : 'text-dark-400 hover:text-white hover:bg-white/5 border border-transparent'
                                            }`}
                                    >
                                        <span className="text-lg group-hover:scale-110 transition-transform">{link.icon}</span>
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Quick Stats */}
                        {stats.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
                                <p className="text-[10px] uppercase tracking-widest font-bold text-dark-500 px-1">Quick Stats</p>
                                {stats.map((stat, i) => (
                                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-dark-800/50">
                                        <span className="text-dark-400 text-xs font-medium">{stat.label}</span>
                                        <span className={`font-bold text-sm ${stat.color || 'text-primary-400'}`}>{stat.value}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
                        <div className="flex items-center justify-between mb-2">
                            {breadcrumbs.length > 0 ? <Breadcrumbs crumbs={breadcrumbs} /> : <div />}
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-dark-400 hover:text-warning hover:bg-warning/10 border border-transparent hover:border-warning/20 transition-all shrink-0"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                Logout
                            </button>
                        </div>
                        {children}
                    </main>
                    <Footer />
                </div>
            </div>
        </div>
    );
}
