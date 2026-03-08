'use client';

/**
 * Reusable Footer Component for inner pages.
 */

import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="relative mt-20 border-t border-white/5 bg-dark-950/50 pt-20 pb-10 overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/5 blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/5 blur-[120px] -z-10" />

            <div className="max-w-7xl mx-auto px-8">
                <div className="grid md:grid-cols-12 gap-12 mb-16">
                    {/* Brand Section */}
                    <div className="md:col-span-5">
                        <Link href="/" className="flex items-center gap-3 mb-6 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-black shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-transform">
                                H
                            </div>
                            <span className="text-2xl font-black bg-gradient-to-r from-white to-dark-300 bg-clip-text text-transparent">
                                HexaAcademy
                            </span>
                        </Link>
                        <p className="text-dark-400 text-base leading-relaxed max-w-sm mb-8">
                            Empowering the next generation of STEM leaders through
                            gamified learning, real-time analytics, and expert-led classrooms.
                        </p>

                        {/* Social Icons Mockup */}
                        <div className="flex gap-4">
                            {['Twitter', 'YouTube', 'Github'].map((social) => (
                                <a
                                    key={social}
                                    href="#"
                                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg hover:bg-primary-500/20 hover:border-primary-500/50 hover:-translate-y-1 transition-all"
                                    title={social}
                                >
                                    <span className="sr-only">{social}</span>
                                    {social === 'Twitter' && '🐦'}
                                    {social === 'Discord' && '👾'}
                                    {social === 'YouTube' && '🎥'}
                                    {social === 'Github' && '💻'}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Columns */}
                    <div className="md:col-span-3">
                        <h4 className="text-white font-bold text-sm uppercase tracking-[0.2em] mb-8">Navigation</h4>
                        <ul className="space-y-4">
                            <li><Link href="/about" className="text-dark-400 hover:text-primary-400 transition-colors">Platform Mission</Link></li>
                            <li><Link href="/courses" className="text-dark-400 hover:text-primary-400 transition-colors">Browse Subjects</Link></li>
                            <li><Link href="/leaderboard" className="text-dark-400 hover:text-primary-400 transition-colors">Global Rankings</Link></li>
                        </ul>
                    </div>

                    <div className="md:col-span-4">
                        <h4 className="text-white font-bold text-sm uppercase tracking-[0.2em] mb-8">Stay Updated</h4>
                        <p className="text-dark-400 text-sm mb-6">Join our newsletter for the latest STEM news and platform updates.</p>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Email address"
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500/50 transition-colors"
                            />
                            <button className="btn-primary py-2 px-5 text-sm">Join</button>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-6 text-xs font-semibold text-dark-500 tracking-widest uppercase">
                        <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                    </div>
                    <p className="text-dark-500 text-xs font-medium">
                        © 2026 HexaAcademy.
                    </p>
                </div>
            </div>
        </footer>
    );
}
