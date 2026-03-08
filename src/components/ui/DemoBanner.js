'use client';

import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

export default function DemoBanner() {
    const { isDemoMode, user, switchRole, hasFirebase } = useAuth();
    const [isVisible, setIsVisible] = useState(true);

    if (!isDemoMode || !isVisible) return null;

    return (
        <div className="bg-gradient-to-r from-primary-600 to-accent-600 text-white py-2 px-4 flex flex-wrap items-center justify-center gap-4 text-xs font-medium z-[100] relative">
            <div className="flex items-center gap-2">
                <span className="bg-white/20 px-2 py-0.5 rounded uppercase tracking-wider text-[10px]">Demo Mode</span>
                <span>Firebase is not configured. Viewing with mock data.</span>
            </div>

            <div className="flex items-center gap-2 bg-black/20 rounded-lg p-1">
                <span className="px-2">Switch View:</span>
                <button
                    onClick={() => switchRole('STUDENT')}
                    className={`px-2 py-0.5 rounded ${user?.role === 'STUDENT' ? 'bg-white text-primary-600' : 'hover:bg-white/10'}`}
                >
                    Student
                </button>
                <button
                    onClick={() => switchRole('TEACHER')}
                    className={`px-2 py-0.5 rounded ${user?.role === 'TEACHER' ? 'bg-white text-primary-600' : 'hover:bg-white/10'}`}
                >
                    Teacher
                </button>
                <button
                    onClick={() => switchRole('ADMIN')}
                    className={`px-2 py-0.5 rounded ${user?.role === 'ADMIN' ? 'bg-white text-primary-600' : 'hover:bg-white/10'}`}
                >
                    Admin
                </button>
            </div>

            <button
                onClick={() => setIsVisible(false)}
                className="ml-auto hover:text-white/70"
            >
                ✕
            </button>
        </div>
    );
}
