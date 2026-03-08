'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';

export default function LandingNavbar({ onGetStarted }) {
    const { user, isDemoMode } = useAuth();
    const pathname = usePathname();

    return (
        <nav className="flex items-center justify-between px-8 py-6 sticky top-0 bg-dark-950/80 backdrop-blur-md z-50">
            <div className="flex items-center gap-2">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-lg font-bold shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform">
                        H
                    </div>
                    <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent group-hover:opacity-80 transition-opacity">
                        HexaAcademy
                    </span>
                </Link>
            </div>

            <div className="flex items-center gap-8">
                {!user && (
                    <div className="hidden md:flex items-center gap-6 text-sm font-medium">
                        <Link
                            href="/"
                            className={`${pathname === '/' ? 'text-white' : 'text-dark-400'} hover:text-white transition-colors`}
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className={`${pathname === '/about' ? 'text-white' : 'text-dark-400'} hover:text-white transition-colors`}
                        >
                            About
                        </Link>
                        <Link
                            href="/contact"
                            className={`${pathname === '/contact' ? 'text-white' : 'text-dark-400'} hover:text-white transition-colors`}
                        >
                            Contact
                        </Link>
                    </div>
                )}

                {!user && (
                    <div className="flex gap-4">
                        <button
                            onClick={onGetStarted || (() => window.scrollTo({ top: 0, behavior: 'smooth' }))}
                            className="btn-primary py-2 px-6 text-sm"
                        >
                            Get Started
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}
