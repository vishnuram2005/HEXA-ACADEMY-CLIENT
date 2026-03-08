'use client';

/**
 * Classroom Hub — Create (teacher) or Join (student) classrooms, plus list view.
 * Teacher: Create Classroom with custom course name OR pick from platform courses.
 * Student: Join with a classroom code.
 * All data fetched from the database via API. Role-aware navigation.
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SidebarLayout from '@/components/ui/SidebarLayout';
import { apiGetMyClassrooms, apiJoinClassroom, apiCreateClassroom, apiGetCourses } from '@/services/api';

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

const CLASS_COLORS = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-violet-500',
];

export default function ClassroomHubPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    // Shared state
    const [classrooms, setClassrooms] = useState([]);
    const [dataLoading, setDataLoading] = useState(true);

    // Student: join
    const [classroomCode, setClassroomCode] = useState('');
    const [joinError, setJoinError] = useState('');
    const [joining, setJoining] = useState(false);

    // Teacher: create
    const [platformCourses, setPlatformCourses] = useState([]);
    const [className, setClassName] = useState('');
    const [courseMode, setCourseMode] = useState('custom'); // 'custom' | 'platform'
    const [customCourse, setCustomCourse] = useState('');
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');

    useEffect(() => {
        if (!loading && !user) router.push('/');
    }, [user, loading, router]);

    // Fetch classrooms (both roles) and platform courses (teacher only)
    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const classroomsRes = await apiGetMyClassrooms();
                setClassrooms(classroomsRes.data.classrooms || []);
                if (user.role === 'TEACHER') {
                    try {
                        const coursesRes = await apiGetCourses();
                        setPlatformCourses(coursesRes.data?.courses || []);
                    } catch { }
                }
            } catch (err) {
                console.error('Failed to fetch classrooms:', err);
            } finally {
                setDataLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const handleJoin = async () => {
        if (!classroomCode.trim()) return;
        setJoining(true);
        setJoinError('');
        try {
            const res = await apiJoinClassroom(classroomCode.trim());
            const classroom = res.data.classroom;
            setClassroomCode('');
            const updated = await apiGetMyClassrooms();
            setClassrooms(updated.data.classrooms || []);
            router.push(`/classroom/${classroom.id}`);
        } catch (err) {
            setJoinError(err.message || 'Failed to join classroom');
        } finally {
            setJoining(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!className.trim()) return;
        if (courseMode === 'custom' && !customCourse.trim()) return;
        if (courseMode === 'platform' && !selectedCourseId) return;

        setCreating(true);
        setCreateError('');
        setCreateSuccess('');
        try {
            const payload = { name: className };
            if (courseMode === 'platform') {
                payload.courseId = parseInt(selectedCourseId);
            } else {
                payload.customCourse = customCourse.trim();
            }
            const res = await apiCreateClassroom(payload);
            const newClassroom = res.data?.classroom;
            setCreateSuccess(`✅ "${newClassroom.name}" created! Join code: ${newClassroom.code}`);
            setClassName('');
            setCustomCourse('');
            setSelectedCourseId('');
            // Refresh classroom list
            const updated = await apiGetMyClassrooms();
            setClassrooms(updated.data.classrooms || []);
        } catch (err) {
            setCreateError(err.message || 'Failed to create classroom');
        } finally {
            setCreating(false);
        }
    };

    const navLinks = user?.role === 'ADMIN' ? ADMIN_LINKS : (user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

    return (
        <SidebarLayout
            links={navLinks}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Classrooms' }]}
        >
            <div className="space-y-10">
                {/* Header */}
                <section className="animate-fade-in">
                    <h1 className="text-4xl font-black mb-2">
                        {isTeacher ? 'My ' : 'My '}<span className="text-gradient">Classrooms</span>
                    </h1>
                    <p className="text-dark-400 font-medium">
                        {isTeacher
                            ? 'Create a new classroom or manage your existing ones.'
                            : 'Join a classroom with a code from your teacher, or select one below to enter.'}
                    </p>
                </section>

                {/* ─── Teacher: Create Classroom ─── */}
                {isTeacher && (
                    <section className="glass-card max-w-2xl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center text-2xl">✏️</div>
                            <div>
                                <h3 className="text-xl font-bold">Create New Classroom</h3>
                                <p className="text-xs text-dark-400">Launch a class and get a join code for students.</p>
                            </div>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-5">
                            {/* Classroom Name */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-2">
                                    Classroom Name
                                </label>
                                <input
                                    type="text"
                                    value={className}
                                    onChange={e => setClassName(e.target.value)}
                                    placeholder="e.g. Grade 10 Physics — Morning"
                                    className="input-field"
                                    required
                                />
                            </div>

                            {/* Course Mode Toggle */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-3">
                                    Course
                                </label>
                                <div className="flex gap-2 mb-4">
                                    <button
                                        type="button"
                                        onClick={() => setCourseMode('custom')}
                                        className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all ${courseMode === 'custom'
                                            ? 'bg-primary-500/20 border-primary-500/50 text-primary-300'
                                            : 'bg-dark-800 border-dark-600 text-dark-400 hover:border-dark-500'}`}
                                    >
                                        ✏️ Custom Course
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCourseMode('platform')}
                                        className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all ${courseMode === 'platform'
                                            ? 'bg-primary-500/20 border-primary-500/50 text-primary-300'
                                            : 'bg-dark-800 border-dark-600 text-dark-400 hover:border-dark-500'}`}
                                    >
                                        📚 Select from Platform
                                    </button>
                                </div>

                                {courseMode === 'custom' ? (
                                    <input
                                        type="text"
                                        value={customCourse}
                                        onChange={e => setCustomCourse(e.target.value)}
                                        placeholder="e.g. Advanced Quantum Mechanics, Class 11 Chemistry..."
                                        className="input-field"
                                        required
                                    />
                                ) : (
                                    <select
                                        value={selectedCourseId}
                                        onChange={e => setSelectedCourseId(e.target.value)}
                                        className="input-field"
                                        required
                                    >
                                        <option value="">Choose a platform course...</option>
                                        {platformCourses.map(c => (
                                            <option key={c.id} value={c.id}>
                                                {c.title} ({c.subject})
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    creating ||
                                    !className.trim() ||
                                    (courseMode === 'custom' && !customCourse.trim()) ||
                                    (courseMode === 'platform' && !selectedCourseId)
                                }
                                className="btn-primary w-full py-3 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {creating ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Creating...
                                    </span>
                                ) : '🎉 Create & Generate Code'}
                            </button>

                            {createSuccess && (
                                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold">
                                    {createSuccess}
                                </div>
                            )}
                            {createError && (
                                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-semibold">
                                    ❌ {createError}
                                </div>
                            )}
                        </form>
                    </section>
                )}

                {/* ─── Student: Join Classroom ─── */}
                {!isTeacher && (
                    <section className="glass-card bg-primary-500/5 border-primary-500/20 max-w-xl">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center text-2xl">🏫</div>
                            <div>
                                <h3 className="text-lg font-bold">Join a Classroom</h3>
                                <p className="text-xs text-dark-400">Enter the classroom code provided by your teacher</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={classroomCode}
                                onChange={e => { setClassroomCode(e.target.value.toUpperCase()); setJoinError(''); }}
                                placeholder="e.g. PHY3A"
                                className="input-field flex-1 font-mono tracking-widest text-center uppercase text-lg"
                                maxLength={10}
                                onKeyDown={e => { if (e.key === 'Enter') handleJoin(); }}
                            />
                            <button
                                onClick={handleJoin}
                                disabled={!classroomCode.trim() || joining}
                                className="btn-primary !px-8 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {joining ? 'Joining...' : 'Join'}
                            </button>
                        </div>
                        {joinError && <p className="text-danger text-sm mt-3">{joinError}</p>}
                    </section>
                )}

                {/* ─── Classroom List (both roles) ─── */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold">{isTeacher ? 'Your Classrooms' : 'Active Classrooms'}</h2>
                        <span className="text-dark-500 text-sm">{classrooms.length} classroom{classrooms.length !== 1 ? 's' : ''}</span>
                    </div>

                    {dataLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : classrooms.length === 0 ? (
                        <div className="glass-card text-center py-16">
                            <p className="text-5xl mb-4">🏫</p>
                            <h3 className="text-xl font-bold mb-2">No classrooms yet</h3>
                            <p className="text-dark-400">
                                {isTeacher ? 'Create your first classroom above to get started!' : 'Enter a classroom code above to join your first classroom!'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {classrooms.map((cls, i) => {
                                const classroom = cls.classroom || cls;
                                const color = CLASS_COLORS[i % CLASS_COLORS.length];
                                return (
                                    <button
                                        key={classroom.id}
                                        onClick={() => router.push(`/classroom/${classroom.id}`)}
                                        className="glass-card !p-0 overflow-hidden text-left group hover:border-primary-500/30 transition-all animate-stagger-fade"
                                        style={{ '--stagger-index': i }}
                                    >
                                        <div className={`h-20 bg-gradient-to-r ${color} opacity-80 flex items-end p-4`}>
                                            <div className="w-12 h-12 rounded-xl bg-dark-900/80 backdrop-blur flex items-center justify-center text-xl font-black border border-white/10 -mb-8 relative z-10">
                                                {classroom.name?.charAt(0) || 'C'}
                                            </div>
                                        </div>
                                        <div className="p-5 pt-8">
                                            <h3 className="text-lg font-bold group-hover:text-primary-400 transition-colors">{classroom.name}</h3>
                                            <p className="text-dark-400 text-sm mt-1">{classroom.course?.title || classroom.customCourse || 'Course'}</p>
                                            <div className="flex items-center gap-3 mt-4">
                                                <span className="badge bg-dark-700 text-dark-300 !py-0.5 !px-2 text-[10px] font-mono">{classroom.code}</span>
                                                <span className="text-dark-500 text-xs">👥 {classroom._count?.members || classroom.members?.length || 0} members</span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </SidebarLayout>
    );
}
