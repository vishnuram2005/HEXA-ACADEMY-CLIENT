'use client';

/**
 * Login/Signup Form Component.
 * Supports Firebase Email/Password and Google OAuth.
 */

import { useState, useEffect } from 'react';
import { auth, googleProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from '@/services/firebase';
import { apiLogin, apiSendOtp, apiVerifyOtp } from '@/services/api';
import PasswordStrength from './PasswordStrength';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MAP_FIREBASE_ERROR } from '@/utils/firebaseErrors';

export default function LoginForm({ onSuccess, initialMode = 'login' }) {
    const router = useRouter();
    const { hasFirebase, isDemoMode, forgotPassword, setPendingMetadata } = useAuth();
    const [isLogin, setIsLogin] = useState(initialMode !== 'signup');
    const [showForgot, setShowForgot] = useState(false);
    const [role, setRole] = useState('STUDENT'); // 'STUDENT' or 'TEACHER'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [grade, setGrade] = useState('');
    const [school, setSchool] = useState('');
    const [department, setDepartment] = useState('');
    const [specialization, setSpecialization] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // OTP State
    const [otpSent, setOtpSent] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);

    useEffect(() => {
        if (initialMode === 'signup') setIsLogin(false);
        if (initialMode === 'login') setIsLogin(true);
    }, [initialMode]);

    const handleSendOtp = async () => {
        if (!email) {
            setError('Please enter your email address first.');
            return;
        }
        setError('');
        setOtpLoading(true);
        try {
            await apiSendOtp(email);
            setOtpSent(true);
            setSuccess('Verification code sent to your email.');
        } catch (err) {
            setError(err.message || 'Failed to send OTP. Please try again.');
        } finally {
            setOtpLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otpCode) {
            setError('Please enter the verification code.');
            return;
        }
        setError('');
        setOtpLoading(true);
        try {
            await apiVerifyOtp(email, otpCode);
            setIsEmailVerified(true);
            setSuccess('Email verified successfully!');
        } catch (err) {
            setError(err.message || 'Invalid or expired code.');
        } finally {
            setOtpLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            if (showForgot) {
                await forgotPassword(email);
                setSuccess('If an account exists for this email, a reset link has been sent.');
                return;
            }

            // Register/login with our backend, passing metadata if signup
            const metadata = !isLogin ? {
                role,
                name,
                grade: role === 'STUDENT' ? grade : null,
                school: role === 'STUDENT' ? school : null,
                department: role === 'TEACHER' ? department : null,
                specialization: role === 'TEACHER' ? specialization : null,
            } : {};

            // If signup, set pending metadata to avoid race condition in AuthContext
            if (!isLogin && setPendingMetadata) {
                setPendingMetadata(metadata);
            }

            let userCredential;
            if (isLogin) {
                userCredential = await signInWithEmailAndPassword(auth, email, password);
            } else {
                if (!isEmailVerified) {
                    setError('Please verify your email address first.');
                    setLoading(false);
                    return;
                }
                userCredential = await createUserWithEmailAndPassword(auth, email, password);
            }

            const result = await apiLogin(metadata);

            // Explicit redirection as requested by user
            const targetRole = result.data.user.role || role;
            router.push(`/dashboard/${targetRole.toLowerCase()}`);

            if (onSuccess) onSuccess(result.data.user);
        } catch (err) {
            console.error('Auth action failed:', err);
            const errorCode = err.code || '';
            const friendlyMessage = MAP_FIREBASE_ERROR(errorCode);
            setError(friendlyMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            await signInWithPopup(auth, googleProvider);
            // For Google sign-in, we don't have role metadata yet, so it defaults to STUDENT
            const result = await apiLogin();
            if (onSuccess) onSuccess(result.data.user);
        } catch (err) {
            setError(err.message || 'Google sign-in failed');
        } finally {
            setLoading(false);
        }
    };

    if (showForgot) {
        return (
            <div className="glass-card max-w-md w-full mx-auto animate-fade-in">
                <h2 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                    Reset Password
                </h2>
                <p className="text-dark-400 text-center mb-6">
                    Enter your email to receive a reset link.
                </p>

                {error && (
                    <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl p-3 mb-4 text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-success/10 border border-success/30 text-success rounded-xl p-3 mb-4 text-sm">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-field"
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl font-bold bg-primary-500 shadow-lg shadow-primary-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                    >
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                </form>

                <button
                    onClick={() => { setShowForgot(false); setError(''); setSuccess(''); }}
                    className="w-full text-center mt-6 text-primary-400 hover:text-primary-300 font-semibold text-sm"
                >
                    Back to Sign In
                </button>
            </div>
        );
    }

    return (
        <div className="glass-card max-w-md w-full mx-auto animate-fade-in">
            <h2 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                {isLogin ? 'Welcome Back' : 'Join HexaAcademy'}
            </h2>
            <p className="text-dark-400 text-center mb-6">
                {isLogin ? 'Sign in to continue learning' : 'Start your STEM journey today'}
            </p>

            {/* Role Picker (Signup only) */}
            {!isLogin && (
                <div className="flex p-1 bg-dark-800 rounded-xl mb-6">
                    <button
                        onClick={() => setRole('STUDENT')}
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'STUDENT' ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-dark-400 hover:text-white'}`}
                    >
                        Student
                    </button>
                    <button
                        onClick={() => setRole('TEACHER')}
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'TEACHER' ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/20' : 'text-dark-400 hover:text-white'}`}
                    >
                        Teacher
                    </button>
                </div>
            )}

            {error && (
                <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl p-3 mb-4 text-sm flex flex-col gap-2">
                    <p>{error}</p>
                    {error.includes('Network') && hasFirebase && (
                        <div className="pt-2 border-t border-danger/20 mt-1">
                            <p className="text-[11px] mb-2 opacity-80">Connectivity issue detected. You can bypass this using local demo mode for development.</p>
                            <button
                                onClick={() => {
                                    if (typeof window !== 'undefined') {
                                        localStorage.setItem('dev_user_id', '1');
                                        window.location.reload();
                                    }
                                }}
                                className="text-xs font-bold underline hover:no-underline"
                            >
                                Try Demo Mode (Dev Only)
                            </button>
                        </div>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                    <input
                        id="signup-name"
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="input-field"
                        required
                    />
                )}
                <input
                    id="auth-email"
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    required
                />

                {/* OTP Step for Signup */}
                {!isLogin && !isEmailVerified && (
                    <div className="space-y-4 p-4 bg-dark-800/50 rounded-2xl border border-dark-600 animate-slide-up">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-white">Email Verification</h3>
                            {otpSent && !isEmailVerified && (
                                <button
                                    type="button"
                                    onClick={handleSendOtp}
                                    className="text-[10px] text-primary-400 hover:text-primary-300 underline"
                                >
                                    Resend Code
                                </button>
                            )}
                        </div>

                        {!otpSent ? (
                            <button
                                type="button"
                                onClick={handleSendOtp}
                                disabled={otpLoading || !email}
                                className="w-full py-2 rounded-xl text-sm font-bold bg-primary-500/10 text-primary-400 border border-primary-500/30 hover:bg-primary-500/20 transition-all disabled:opacity-50"
                            >
                                {otpLoading ? 'Sending...' : 'Send Verification Code'}
                            </button>
                        ) : (
                            <div className="space-y-4">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Enter 6-digit code"
                                        value={otpCode}
                                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        className={`w-full bg-dark-900 border border-dark-600 rounded-xl px-4 py-3 text-center transition-all outline-none focus:border-primary-500 font-bold ${otpCode ? 'text-2xl tracking-[0.5em]' : 'text-sm tracking-normal'
                                            }`}
                                        maxLength={6}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={handleVerifyOtp}
                                    disabled={otpLoading || otpCode.length !== 6}
                                    className="w-full py-3 rounded-xl font-bold bg-primary-500 text-white shadow-lg shadow-primary-500/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 transition-all"
                                >
                                    {otpLoading ? 'Verifying...' : 'Verify Email'}
                                </button>
                            </div>
                        )}
                        <p className="text-[10px] text-dark-400 text-center">
                            We'll send a code to your email to make sure it's really you.
                        </p>
                    </div>
                )}

                {/* Password and metadata hidden until email verified for Signup */}
                {(!isLogin && isEmailVerified || isLogin) && (
                    <div className="space-y-4 animate-fade-in">
                        <div className="relative group/pass">
                            <input
                                id="auth-password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field pr-12"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white transition-colors"
                            >
                                {showPassword ? (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                )}
                            </button>
                            {!isLogin && <PasswordStrength password={password} />}
                            {isLogin && (
                                <div className="flex justify-end mt-1">
                                    <button
                                        type="button"
                                        onClick={() => { setShowForgot(true); setError(''); }}
                                        className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Conditional Fields */}
                        {!isLogin && role === 'STUDENT' && (
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    placeholder="Grade (e.g. 10)"
                                    value={grade}
                                    onChange={(e) => setGrade(e.target.value)}
                                    className="input-field"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="School"
                                    value={school}
                                    onChange={(e) => setSchool(e.target.value)}
                                    className="input-field"
                                    required
                                />
                            </div>
                        )}

                        {!isLogin && role === 'TEACHER' && (
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    placeholder="Department"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    className="input-field"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Specialization"
                                    value={specialization}
                                    onChange={(e) => setSpecialization(e.target.value)}
                                    className="input-field"
                                    required
                                />
                            </div>
                        )}
                    </div>
                )}

                {(isLogin || isEmailVerified) && (
                    <button
                        id="auth-submit"
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 rounded-xl font-bold transition-all shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 ${role === 'TEACHER' && !isLogin ? 'bg-accent-500 shadow-accent-500/20' : 'bg-primary-500 shadow-primary-500/20'}`}
                    >
                        {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                    </button>
                )}
            </form>

            <div className="flex items-center my-6">
                <div className="flex-1 border-t border-dark-600"></div>
                <span className="px-4 text-dark-400 text-sm">or</span>
                <div className="flex-1 border-t border-dark-600"></div>
            </div>

            <button
                id="google-signin"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-white text-dark-900 px-6 py-3 rounded-xl font-semibold hover:bg-dark-100 transition-all duration-200 disabled:opacity-50"
            >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
            </button>

            <p className="text-center mt-6 text-dark-400 text-sm">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                    id="toggle-auth-mode"
                    onClick={() => { setIsLogin(!isLogin); setError(''); }}
                    className="text-primary-400 hover:text-primary-300 font-semibold"
                >
                    {isLogin ? 'Sign Up' : 'Sign In'}
                </button>
            </p>
        </div>
    );
}
