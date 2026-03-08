'use client';

/**
 * Profile & Settings Page — User stats, achievements, and account info.
 * Fetches real achievements from the database via API.
 * Falls back to mock data gracefully if the API is unavailable.
 */

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SidebarLayout from '@/components/ui/SidebarLayout';
import AchievementBadge from '@/components/gamification/AchievementBadge';
import { apiGetAchievements, apiUpdateProfile, apiGetProfileStats, apiUploadAvatar } from '@/services/api';

const API_HOST = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

// Must match server/src/utils/xpConfig.js
const LEVEL_THRESHOLDS = [
    { level: 1, xpRequired: 0, title: 'Newcomer' },
    { level: 2, xpRequired: 50, title: 'Learner' },
    { level: 3, xpRequired: 150, title: 'Explorer' },
    { level: 4, xpRequired: 300, title: 'Scholar' },
    { level: 5, xpRequired: 500, title: 'Great Schooler' },
    { level: 6, xpRequired: 800, title: 'Scientist' },
    { level: 7, xpRequired: 1200, title: 'Physicist' },
    { level: 8, xpRequired: 1800, title: 'Mastermind' },
    { level: 9, xpRequired: 2500, title: 'Genius' },
    { level: 10, xpRequired: 3500, title: 'Legend' },
];

/** Resolve avatar URL — handles server-relative paths, full URLs, and null */
function resolveAvatarUrl(url) {
    if (!url) return null;
    if (url.startsWith('/uploads')) return `${API_HOST}${url}`;
    if (url.startsWith('http')) return url;
    return null;
}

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

export default function ProfilePage() {
    const { user, loading, logout, refreshUser } = useAuth();
    const isTeacher = user?.role === 'TEACHER';
    const router = useRouter();
    const fileInputRef = useRef(null);
    const [editName, setEditName] = useState('');
    const [editEmail, setEditEmail] = useState('');
    const [editUsername, setEditUsername] = useState('');
    const [editDob, setEditDob] = useState('');
    const [editGrade, setEditGrade] = useState('10');
    const [school, setSchool] = useState('');
    const [department, setDepartment] = useState('');
    const [specialization, setSpecialization] = useState('');
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [avatarFile, setAvatarFile] = useState(null); // actual File object for upload
    const [achievements, setAchievements] = useState([]);
    const [profileStats, setProfileStats] = useState(null);
    const [saveStatus, setSaveStatus] = useState(null);
    const [bio, setBio] = useState('');
    const [links, setLinks] = useState([]); // Array of { label, url }

    useEffect(() => {
        if (!loading && !user) router.push('/');
        if (user) {
            setEditName(user.name || '');
            setEditEmail(user.email || '');
            setEditUsername(user.username || user.name?.toLowerCase().replace(/\s+/g, '_') || '');
            setEditDob(user.dob ? new Date(user.dob).toISOString().split('T')[0] : '');
            setEditGrade(user.grade || '10');
            setSchool(user.school || '');
            setDepartment(user.department || '');
            setSpecialization(user.specialization || '');
            setBio(user.bio || '');
            setLinks(user.links || []);
            // Always sync avatar from DB user context (ensures it re-loads after navigation)
            if (user.avatarUrl) {
                if (user.avatarUrl.startsWith('/uploads')) {
                    setAvatarPreview(`${API_HOST}${user.avatarUrl}`);
                } else if (user.avatarUrl.startsWith('http')) {
                    setAvatarPreview(user.avatarUrl);
                }
            } else {
                setAvatarPreview(null);
            }
        }
    }, [user, loading, router]);

    // Fetch achievements and real profile stats from DB
    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const [achievementsRes, statsRes] = await Promise.all([
                    apiGetAchievements(),
                    apiGetProfileStats(),
                ]);
                if (achievementsRes.data?.achievements) {
                    setAchievements(achievementsRes.data.achievements);
                }
                if (statsRes.data) {
                    setProfileStats(statsRes.data);
                }
            } catch (err) {
                console.error('Failed to fetch profile data:', err);
            }
        };
        fetchData();
    }, [user]);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const weeklyXPHistory = profileStats?.weeklyXPHistory || [];
    const totalWeekXP = profileStats?.weeklyXP ?? weeklyXPHistory.reduce((a, d) => a + d.xp, 0);

    // Real-time level progress from DB thresholds
    const currentThreshold = LEVEL_THRESHOLDS.find(t => t.level === user.level) || LEVEL_THRESHOLDS[0];
    const nextThreshold = LEVEL_THRESHOLDS.find(t => t.level === user.level + 1);
    const xpIntoLevel = user.xp - currentThreshold.xpRequired;
    const xpNeededForNext = nextThreshold ? nextThreshold.xpRequired - currentThreshold.xpRequired : 1;
    const xpProgress = nextThreshold ? Math.round(Math.min((xpIntoLevel / xpNeededForNext) * 100, 100)) : 100;
    const xpToNextLevel = nextThreshold ? nextThreshold.xpRequired : currentThreshold.xpRequired;
    const displayedAvatar = avatarPreview || resolveAvatarUrl(user.avatarUrl);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarFile(file); // store for upload on save
            const reader = new FileReader();
            reader.onloadend = () => setAvatarPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const navLinks = user?.role === 'ADMIN' ? ADMIN_LINKS : (user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS);

    return (
        <SidebarLayout
            links={navLinks}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Profile' }]}
        >
            <div className="space-y-10 max-w-5xl">
                {/* Profile Header */}
                <section className="glass-card flex flex-col md:flex-row items-center gap-8 animate-fade-in">
                    {/* Avatar with upload */}
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 p-1">
                            <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center overflow-hidden">
                                {displayedAvatar ? (
                                    <img src={displayedAvatar} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-4xl font-black">{user.name.charAt(0)}</span>
                                )}
                            </div>
                        </div>
                        {/* Overlay */}
                        <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-xs font-bold">📷 Change</span>
                        </div>
                        {!isTeacher && (
                            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-xs font-bold border-2 border-dark-900">
                                {user.level}
                            </div>
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                    </div>

                    {/* User Info */}
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl font-black mb-1">{user.name}</h1>
                        {isTeacher && (department || specialization) && (
                            <p className="text-primary-400 font-bold mb-1">
                                {[department, specialization].filter(Boolean).join(' • ')}
                            </p>
                        )}
                        <p className="text-dark-400 mb-3">{user.email}</p>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                            <span className="badge-level">{isTeacher ? user.role : user.title}</span>
                            {!isTeacher && (
                                <>
                                    <span className="badge-xp">⚡ {user.xp.toLocaleString()} XP</span>
                                    <span className="badge bg-dark-700 text-dark-300 border border-dark-600">Level {user.level}</span>
                                </>
                            )}
                        </div>
                    </div>

                    {!isTeacher && (
                        <div className="relative w-24 h-24 shrink-0">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="40" fill="none" stroke="rgb(30,41,59)" strokeWidth="6" />
                                <circle
                                    cx="50" cy="50" r="40" fill="none"
                                    stroke="url(#profileGrad)" strokeWidth="6"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(xpProgress / 100) * 251} 251`}
                                    className="transition-all duration-1000 ease-out"
                                />
                                <defs>
                                    <linearGradient id="profileGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#6366f1" />
                                        <stop offset="100%" stopColor="#d946ef" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-lg font-black">{xpProgress}%</span>
                                <span className="text-[9px] text-dark-400">{xpIntoLevel}/{xpNeededForNext} XP</span>
                            </div>
                        </div>
                    )}
                </section>

                <div className="grid lg:grid-cols-3 gap-10">
                    {/* Left: Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="glass-card !p-4 text-center">
                                <p className="text-2xl font-black text-primary-400">
                                    {isTeacher ? (profileStats?.activeClassrooms ?? '—') : (profileStats?.enrolledCourses ?? '—')}
                                </p>
                                <p className="text-dark-400 text-xs mt-1">{isTeacher ? 'Active Classes' : 'Courses'}</p>
                            </div>
                            <div className="glass-card !p-4 text-center">
                                <p className="text-2xl font-black text-accent-400">
                                    {isTeacher ? (profileStats?.totalStudents ?? '—') : (profileStats?.quizzesDone ?? '—')}
                                </p>
                                <p className="text-dark-400 text-xs mt-1">{isTeacher ? 'Total Students' : 'Quizzes Done'}</p>
                            </div>
                            {isTeacher ? (
                                <div className="glass-card !p-4 text-center">
                                    <p className="text-2xl font-black text-warning">
                                        {profileStats?.quizzesCreated ?? '—'}
                                    </p>
                                    <p className="text-dark-400 text-xs mt-1">Quizzes Authored</p>
                                </div>
                            ) : (
                                <>
                                    <div className="glass-card !p-4 text-center">
                                        <p className="text-2xl font-black text-warning">{totalWeekXP}</p>
                                        <p className="text-dark-400 text-xs mt-1">Weekly XP</p>
                                    </div>
                                    <div className="glass-card !p-4 text-center">
                                        <p className="text-2xl font-black text-success">{profileStats?.streakDays ?? 0} 🔥</p>
                                        <p className="text-dark-400 text-xs mt-1">Day Streak</p>
                                    </div>
                                </>
                            )}
                        </section>

                        {/* Professional Bio section for Teachers */}
                        {isTeacher && (
                            <section className="glass-card space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold">Professional Profile</h2>
                                    <span className="text-[10px] text-dark-500 uppercase tracking-widest font-black">Public Bio</span>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Bibliography / Teaching Philosophy</label>
                                        <textarea
                                            value={bio}
                                            onChange={e => setBio(e.target.value)}
                                            className="input-field min-h-[120px] py-3 resize-none"
                                            placeholder="Write a short bio or describe your teaching style..."
                                        />
                                    </div>

                                    <div>
                                        <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Professional Links</label>
                                        <div className="grid gap-2">
                                            {links.map((link, idx) => (
                                                <div key={idx} className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={link.label}
                                                        onChange={e => {
                                                            const newLinks = [...links];
                                                            newLinks[idx].label = e.target.value;
                                                            setLinks(newLinks);
                                                        }}
                                                        className="input-field !w-1/3 !py-2 text-xs"
                                                        placeholder="Label"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={link.url}
                                                        onChange={e => {
                                                            const newLinks = [...links];
                                                            newLinks[idx].url = e.target.value;
                                                            setLinks(newLinks);
                                                        }}
                                                        className="input-field !py-2 text-xs"
                                                        placeholder="URL"
                                                    />
                                                    <button
                                                        onClick={() => setLinks(links.filter((_, i) => i !== idx))}
                                                        className="p-2 text-dark-500 hover:text-danger"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                onClick={() => setLinks([...links, { label: '', url: '' }])}
                                                className="btn-secondary !py-2 !px-4 text-xs !w-fit mt-1"
                                            >
                                                + Add Link
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Achievements & Weekly Activity (Students only) */}
                        {!isTeacher && (
                            <>
                                <section>
                                    <h2 className="text-2xl font-bold mb-4">Achievements</h2>
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        {achievements.map((ach, i) => (
                                            <div
                                                key={ach.id}
                                                className="animate-stagger-fade"
                                                style={{ '--stagger-index': i }}
                                            >
                                                <AchievementBadge achievement={ach} unlocked={ach.unlocked} />
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section className="glass-card">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-lg">📊 Weekly Activity</h3>
                                        <span className="text-warning text-sm font-bold">{totalWeekXP} XP this week</span>
                                    </div>
                                    <div className="flex items-end gap-2 h-32">
                                        {(weeklyXPHistory.length > 0 ? weeklyXPHistory : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => ({ date: d, xp: 0 }))).map((day, i) => {
                                            const maxXP = Math.max(...(weeklyXPHistory.length > 0 ? weeklyXPHistory : [{ xp: 1 }]).map(d => d.xp), 1);
                                            const height = Math.max((day.xp / maxXP) * 100, 4);
                                            return (
                                                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                                    <span className="text-[10px] text-dark-400 font-mono">{day.xp > 0 ? day.xp : ''}</span>
                                                    <div
                                                        className={`w-full rounded-t-lg transition-all duration-500 hover:opacity-80 ${day.xp > 0 ? 'bg-gradient-to-t from-primary-500 to-accent-500' : 'bg-dark-700'}`}
                                                        style={{ height: `${height}%`, minHeight: '4px' }}
                                                    />
                                                    <span className="text-[10px] text-dark-500 font-medium">{day.date}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            </>
                        )}
                    </div>

                    {/* Right: Account Settings */}
                    <div className="space-y-6">
                        {/* Profile Details */}
                        <div className="glass-card space-y-4">
                            <h3 className="font-bold text-lg">Account Settings</h3>

                            {/* Profile Image */}
                            <div>
                                <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Profile Picture</label>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 p-0.5 shrink-0">
                                        <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center overflow-hidden">
                                            {displayedAvatar ? (
                                                <img src={displayedAvatar} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-lg font-black">{user.name.charAt(0)}</span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="btn-secondary !py-2 !px-4 text-xs"
                                    >
                                        Upload Photo
                                    </button>
                                    {avatarPreview && (
                                        <button
                                            onClick={() => setAvatarPreview(null)}
                                            className="text-dark-500 hover:text-danger text-xs transition-colors"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Username */}
                            <div>
                                <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Username</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500 text-sm">@</span>
                                    <input
                                        type="text"
                                        value={editUsername}
                                        onChange={e => setEditUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                                        className="input-field !pl-8"
                                        placeholder="username"
                                    />
                                </div>
                            </div>

                            {/* Display Name */}
                            <div>
                                <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Display Name</label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={e => setEditName(e.target.value)}
                                    className="input-field"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Email</label>
                                <input
                                    type="email"
                                    value={editEmail}
                                    onChange={e => setEditEmail(e.target.value)}
                                    className="input-field"
                                />
                            </div>

                            {/* DOB */}
                            <div>
                                <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Date of Birth</label>
                                <input
                                    type="date"
                                    value={editDob}
                                    onChange={e => setEditDob(e.target.value)}
                                    className="input-field"
                                />
                            </div>

                            {/* Student Fields */}
                            {user.role === 'STUDENT' && (
                                <>
                                    <div>
                                        <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Grade</label>
                                        <select
                                            value={editGrade}
                                            onChange={e => setEditGrade(e.target.value)}
                                            className="input-field cursor-pointer"
                                        >
                                            {Array.from({ length: 7 }, (_, i) => i + 6).map(grade => (
                                                <option key={grade} value={grade}>Grade {grade}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">School</label>
                                        <input
                                            type="text"
                                            value={school}
                                            onChange={e => setSchool(e.target.value)}
                                            className="input-field"
                                            placeholder="Enter your school"
                                        />
                                    </div>
                                </>
                            )}

                            {/* Teacher Fields */}
                            {user.role === 'TEACHER' && (
                                <>
                                    <div>
                                        <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Department</label>
                                        <input
                                            type="text"
                                            value={department}
                                            onChange={e => setDepartment(e.target.value)}
                                            className="input-field"
                                            placeholder="e.g. Science, Mathematics"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-dark-400 text-xs font-medium uppercase tracking-wider block mb-1.5">Specialization</label>
                                        <input
                                            type="text"
                                            value={specialization}
                                            onChange={e => setSpecialization(e.target.value)}
                                            className="input-field"
                                            placeholder="e.g. Quantum Physics, Organic Chemistry"
                                        />
                                    </div>
                                </>
                            )}

                            <button
                                className="btn-primary w-full"
                                disabled={saveStatus === 'saving'}
                                onClick={async () => {
                                    setSaveStatus('saving');
                                    try {
                                        // 1. Upload avatar file if changed
                                        let finalAvatarUrl = user.avatarUrl;
                                        if (avatarFile) {
                                            const uploadRes = await apiUploadAvatar(avatarFile);
                                            finalAvatarUrl = uploadRes.data.avatarUrl;
                                            setAvatarFile(null); // clear after upload
                                        }

                                        // 2. Save all profile fields to DB
                                        await apiUpdateProfile({
                                            name: editName,
                                            email: editEmail,
                                            username: editUsername,
                                            dob: editDob || null,
                                            avatarUrl: finalAvatarUrl,
                                            grade: editGrade,
                                            school,
                                            department,
                                            specialization,
                                            bio,
                                            links,
                                        });

                                        // 3. Refresh user context so all pages reflect changes
                                        await refreshUser();
                                        setSaveStatus('saved');
                                        setTimeout(() => setSaveStatus(null), 2500);
                                    } catch (err) {
                                        console.error('Save failed:', err);
                                        setSaveStatus('error');
                                        setTimeout(() => setSaveStatus(null), 2500);
                                    }
                                }}
                            >
                                {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? '✅ Saved!' : saveStatus === 'error' ? '❌ Error' : 'Save Changes'}
                            </button>
                        </div>

                        {/* Preferences */}
                        <div className="glass-card space-y-4">
                            <h3 className="font-bold">Preferences</h3>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-sm">Email Notifications</p>
                                    <p className="text-dark-500 text-xs">Quizzes, achievements, updates</p>
                                </div>
                                <div className="w-11 h-6 rounded-full bg-primary-500 p-0.5 cursor-pointer">
                                    <div className="w-5 h-5 rounded-full bg-white translate-x-5 transition-transform" />
                                </div>
                            </div>
                            {!isTeacher && (
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-sm">Sound Effects</p>
                                        <p className="text-dark-500 text-xs">XP chimes, achievement sounds</p>
                                    </div>
                                    <div className="w-11 h-6 rounded-full bg-dark-600 p-0.5 cursor-pointer">
                                        <div className="w-5 h-5 rounded-full bg-dark-300 transition-transform" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            className="w-full glass-card !p-4 flex items-center justify-center gap-3 text-warning font-bold hover:bg-warning/10 hover:border-warning/30 transition-all group"
                        >
                            <svg className="w-5 h-5 group-hover:translate-x-[-2px] transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Log Out
                        </button>

                        {/* Danger Zone */}
                        <div className="glass-card space-y-3 border-danger/20">
                            <h3 className="font-bold text-danger">Danger Zone</h3>
                            <p className="text-dark-400 text-sm">Permanently delete your account and all data.</p>
                            <button className="w-full py-2.5 px-4 rounded-xl border border-danger/30 text-danger text-sm font-semibold hover:bg-danger/10 transition-all">
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </SidebarLayout>
    );
}
