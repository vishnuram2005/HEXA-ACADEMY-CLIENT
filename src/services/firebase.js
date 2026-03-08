/**
 * Firebase Client Configuration.
 * Lazily initialises Firebase Auth only in the browser when valid
 * environment variables are present.  During `next build` (SSR /
 * static-generation) the exports are safe no-ops so the build
 * succeeds without real credentials.
 */

import { initializeApp, getApps } from 'firebase/app';
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup as _signInWithPopup,
    signInWithEmailAndPassword as _signInWithEmailAndPassword,
    createUserWithEmailAndPassword as _createUserWithEmailAndPassword,
    signOut as _signOut,
    onAuthStateChanged as _onAuthStateChanged,
    sendPasswordResetEmail as _sendPasswordResetEmail,
} from 'firebase/auth';

// ── Helpers ──────────────────────────────────────────────────

const isBrowser = typeof window !== 'undefined';

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const hasValidConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// ── Lazy singleton ───────────────────────────────────────────

let _app = null;
let _auth = null;
let _googleProvider = null;

function getFirebaseApp() {
    if (_app) return _app;
    if (!isBrowser || !hasValidConfig) return null;
    _app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    return _app;
}

function getFirebaseAuth() {
    if (_auth) return _auth;
    const app = getFirebaseApp();
    if (!app) return null;
    _auth = getAuth(app);
    return _auth;
}

function getGoogleProvider() {
    if (_googleProvider) return _googleProvider;
    if (!isBrowser) return null;
    _googleProvider = new GoogleAuthProvider();
    return _googleProvider;
}

// ── Public API ───────────────────────────────────────────────
// These wrappers are safe to call even during SSR — they return
// stubs / no-ops when Firebase is not available.

/** Firebase Auth instance (may be null during SSR) */
const auth = new Proxy(
    {},
    {
        get(_target, prop) {
            const realAuth = getFirebaseAuth();
            if (!realAuth) return undefined;
            const value = realAuth[prop];
            return typeof value === 'function' ? value.bind(realAuth) : value;
        },
        set(_target, prop, value) {
            const realAuth = getFirebaseAuth();
            if (realAuth) realAuth[prop] = value;
            return true;
        },
    }
);

const googleProvider = new Proxy(
    {},
    {
        get(_target, prop) {
            const real = getGoogleProvider();
            if (!real) return undefined;
            const value = real[prop];
            return typeof value === 'function' ? value.bind(real) : value;
        },
    }
);

// Wrapped Firebase methods — fall through to real implementations
// when a valid auth instance exists, otherwise do nothing.

function signInWithPopup(authInstance, provider) {
    const realAuth = getFirebaseAuth();
    if (!realAuth) return Promise.reject(new Error('Firebase not configured'));
    return _signInWithPopup(realAuth, getGoogleProvider() || provider);
}

function signInWithEmailAndPassword(authInstance, email, password) {
    const realAuth = getFirebaseAuth();
    if (!realAuth) return Promise.reject(new Error('Firebase not configured'));
    return _signInWithEmailAndPassword(realAuth, email, password);
}

function createUserWithEmailAndPassword(authInstance, email, password) {
    const realAuth = getFirebaseAuth();
    if (!realAuth) return Promise.reject(new Error('Firebase not configured'));
    return _createUserWithEmailAndPassword(realAuth, email, password);
}

function signOut(authInstance) {
    const realAuth = getFirebaseAuth();
    if (!realAuth) return Promise.resolve();
    return _signOut(realAuth);
}

function onAuthStateChanged(authInstance, callback) {
    const realAuth = getFirebaseAuth();
    if (!realAuth) {
        // During SSR or when Firebase is not configured, call with null
        // user immediately and return a noop unsubscribe.
        if (typeof callback === 'function') {
            // Use setTimeout so the caller's component has mounted
            setTimeout(() => callback(null), 0);
        }
        return () => { };
    }
    return _onAuthStateChanged(realAuth, callback);
}

function sendPasswordResetEmail(authInstance, email) {
    const realAuth = getFirebaseAuth();
    if (!realAuth) return Promise.reject(new Error('Firebase not configured'));
    return _sendPasswordResetEmail(realAuth, email);
}

export {
    auth,
    googleProvider,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
};

export default getFirebaseApp();
