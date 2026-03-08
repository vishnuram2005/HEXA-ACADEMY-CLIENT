'use client';

/**
 * AuthContext — Central authentication management.
 *
 * Two modes:
 *  1. Demo Mode (no Firebase config) — Creates a fake user, stores id=1 in
 *     localStorage so api.js can send dev-bypass headers to the backend.
 *     Backend uses the DB user at id=1 (seeded as Alex Rivera / STUDENT).
 *  2. Real Mode (Firebase configured) — Standard Firebase auth flow that
 *     syncs with the backend DB on login.
 */

import { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
    auth as firebaseAuth,
    onAuthStateChanged,
    signOut as firebaseSignOut,
    sendPasswordResetEmail
} from '@/services/firebase';
import { apiLogin, apiGetProfile } from '@/services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDemoMode, setIsDemoMode] = useState(false);

    // Ref to hold metadata during signup to avoid race conditions with onAuthStateChanged
    const pendingMetadataRef = useRef(null);
    const setPendingMetadata = (metadata) => {
        pendingMetadataRef.current = metadata;
    };

    // Check if Firebase is properly configured
    const hasFirebase = Boolean(
        process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    );

    useEffect(() => {
        if (!hasFirebase) {
            // ... (demo mode logic)
            console.info('🛠️ HexaAcademy: Firebase not configured. Entering Demo Mode.');
            setIsDemoMode(true);

            // Store dev user ID so api.js sends dev-bypass headers
            // id=1 is the seeded student (Alex Rivera)
            if (typeof window !== 'undefined') {
                localStorage.setItem('dev_user_id', '1');
            }

            // Try to load the actual DB user (requires backend running + seed)
            const loadDemoUser = async () => {
                // Set fallback immediately so protected pages don't redirect
                setUser(getDemoUserFallback());
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/1`, {
                        headers: {
                            'Authorization': 'Bearer dev-bypass',
                            'X-Dev-User-Id': '1',
                            'Content-Type': 'application/json',
                        },
                    });
                    if (res.ok) {
                        const data = await res.json();
                        const dbUser = data.data?.user;
                        if (dbUser) setUser(dbUser);
                    }
                } catch {
                    // Keep the fallback user that was already set
                }
                setLoading(false);
            };
            loadDemoUser();
            return;
        }

        // ── Real Mode (Firebase) ────────────────────────────────
        const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
            if (firebaseUser) {
                // Capture metadata BEFORE try so it's accessible in catch too
                const currentMetadata = pendingMetadataRef.current;

                try {
                    // Clear any leftover demo state
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('dev_user_id');
                    }

                    // Sync with backend using metadata if present (ensure it's never passed as null)
                    const loginRes = await apiLogin(currentMetadata || {});
                    const dbUser = loginRes.data.user;

                    setUser(dbUser);

                    // Successfully synced, clear the ref
                    pendingMetadataRef.current = null;
                } catch (err) {
                    console.error('Failed to sync with backend:', err);

                    // Fallback using the cached metadata role
                    setUser({
                        id: firebaseUser.uid,
                        name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                        email: firebaseUser.email,
                        role: currentMetadata?.role || 'STUDENT',
                        xp: 0,
                        level: 1,
                        title: 'Newcomer',
                    });
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [hasFirebase]);

    const login = async (email, password) => {
        if (isDemoMode) {
            // Demo mode — switch role by changing dev_user_id
            // id=1 STUDENT, id=2 TEACHER, id=3 ADMIN
            return;
        }
        // Real login handled by LoginForm.js calling Firebase directly
    };

    const logout = async () => {
        if (isDemoMode) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('dev_user_id');
            }
            setUser(null);
            return;
        }
        await firebaseSignOut(firebaseAuth);
    };

    /** Refresh user data from the backend DB */
    const refreshUser = async () => {
        try {
            const res = await apiGetProfile();
            setUser(res.data.user);
        } catch (err) {
            console.error('Failed to refresh user:', err);
        }
    };

    /** Switch role in demo mode — changes which seeded user is active */
    const switchRole = async (role) => {
        if (!isDemoMode) return;
        const roleToId = { STUDENT: '1', TEACHER: '2', ADMIN: '3' };
        const newId = roleToId[role] || '1';
        if (typeof window !== 'undefined') {
            localStorage.setItem('dev_user_id', newId);
            // Redirect to dashboard
            window.location.href = `/dashboard/${role.toLowerCase()}`;
        }
        // Immediately set fallback so the protected page guard doesn't bounce the user
        setUser({ ...getDemoUserFallback(), role });
        // Then try to fetch real user from DB in background
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/${newId}`,
                { headers: { 'Authorization': 'Bearer dev-bypass', 'X-Dev-User-Id': newId, 'Content-Type': 'application/json' } }
            );
            if (res.ok) {
                const data = await res.json();
                const dbUser = data.data?.user;
                if (dbUser) setUser(dbUser);
            }
        } catch {
            // Keep the fallback user that was already set
        }
    };

    const forgotPassword = async (email) => {
        if (isDemoMode) {
            console.info('🛠️ HexaAcademy: Password reset not available in demo mode.');
            return;
        }
        return await sendPasswordResetEmail(firebaseAuth, email);
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            isDemoMode,
            login,
            logout,
            forgotPassword,
            refreshUser,
            switchRole,
            hasFirebase,
            setPendingMetadata
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);

/** Fallback user object when backend is unreachable */
function getDemoUserFallback() {
    return {
        id: 1,
        name: 'Demo Student',
        email: 'student@hexaacademy.com',
        role: 'STUDENT',
        xp: 1250,
        level: 5,
        title: 'Rising Star',
        avatarUrl: null,
    };
}
