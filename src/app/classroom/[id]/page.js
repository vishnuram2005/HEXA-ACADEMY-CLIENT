'use client';

/**
 * Classroom Page — Tabbed interface with stream, quizzes, members, and leaderboard.
 * Fetches real classroom data from the database via API.
 * Role-aware navigation: Teacher and Student see different sidebar links.
 * - Teacher: Delete classroom, remove members, create/edit/delete quizzes
 * - Student: Leave classroom, view leaderboard
 */

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SidebarLayout from '@/components/ui/SidebarLayout';
import { ClassroomStream } from '@/components/classroom/ClassroomStream';
import {
    apiGetClassroom, apiGetClassroomPosts, apiCreateClassroomPost,
    apiAddModule, apiUpdateModule, apiDeleteModule,
    apiDeleteClassroom, apiRemoveMember, apiLeaveClassroom,
} from '@/services/api';
import ModuleCreator from '@/components/teacher/ModuleCreator';
import Link from 'next/link';
import ConfirmModal from '@/components/ui/ConfirmModal';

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

const STUDENT_TABS = ['Stream', 'Quizzes', 'Members', 'Leaderboard'];
const TEACHER_TABS = ['Stream', 'Quizzes', 'Members', 'Leaderboard'];


export default function ClassroomPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, loading } = useAuth();
    const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

    const [activeTab, setActiveTab] = useState('Stream');
    const [classroom, setClassroom] = useState(null);
    const [posts, setPosts] = useState([]);
    const [showCreator, setShowCreator] = useState(false);
    const [editingQuiz, setEditingQuiz] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [removingMemberId, setRemovingMemberId] = useState(null);
    const [dataLoading, setDataLoading] = useState(true);
    const [postLoading, setPostLoading] = useState(false);
    const [fetchError, setFetchError] = useState('');

    // Modal state: { type: 'delete-classroom'|'leave'|'delete-quiz'|'remove-member', payload }
    const [modal, setModal] = useState(null);

    useEffect(() => {
        if (!loading && !user) router.push('/');
    }, [user, loading, router]);

    // Fetch classroom and posts
    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const [classroomRes, postsRes] = await Promise.all([
                    apiGetClassroom(id),
                    apiGetClassroomPosts(id),
                ]);
                setClassroom(classroomRes.data?.classroom || null);
                setPosts(postsRes.data?.posts || []);
            } catch (err) {
                console.error('Failed to fetch classroom:', err.message);
                setFetchError(err.message || 'Failed to load classroom');
            } finally {
                setDataLoading(false);
            }
        };
        fetchData();
    }, [id, user]);

    const refreshClassroom = async () => {
        const res = await apiGetClassroom(id);
        setClassroom(res.data?.classroom);
    };

    // ── Stream ───────────────────────────────────────────────
    const handleCreatePost = async (postData) => {
        setPostLoading(true);
        try {
            const res = await apiCreateClassroomPost(id, postData);
            const newPost = res.data?.post || {
                id: Date.now(),
                content: postData.content,
                createdAt: new Date().toISOString(),
                authorId: user?.id,
                author: { name: user?.name || 'You' },
                attachments: postData.attachments || null,
            };
            setPosts(prev => [newPost, ...prev]);
        } catch (err) {
            console.error('Failed to create post:', err.message);
        } finally {
            setPostLoading(false);
        }
    };

    // ── Quiz CRUD ────────────────────────────────────────────
    const handleSaveModule = async (moduleData) => {
        if (!classroom?.courseId) return;
        try {
            await apiAddModule(classroom.courseId, moduleData);
            setShowCreator(false);
            await refreshClassroom();
        } catch (err) {
            console.error('Failed to save module:', err.message);
            alert('Failed to create quiz: ' + err.message);
        }
    };

    const handleUpdateModule = async (moduleData) => {
        if (!editingQuiz) return;
        try {
            await apiUpdateModule(editingQuiz.id, moduleData);
            setEditingQuiz(null);
            await refreshClassroom();
        } catch (err) {
            console.error('Failed to update module:', err.message);
            alert('Failed to update quiz: ' + err.message);
        }
    };

    const handleDeleteModule = async () => {
        const quizId = modal?.payload?.quizId;
        if (!quizId) return;
        setModal(null);
        setDeletingId(quizId);
        try {
            await apiDeleteModule(quizId);
            await refreshClassroom();
        } catch (err) {
            console.error('Failed to delete module:', err.message);
            alert('Failed to delete quiz: ' + err.message);
        } finally {
            setDeletingId(null);
        }
    };

    // ── Classroom Management ─────────────────────────────────
    const handleDeleteClassroom = async () => {
        setModal(null);
        try {
            await apiDeleteClassroom(id);
            router.push('/classroom');
        } catch (err) {
            console.error('Failed to delete classroom:', err.message);
            alert('Failed to delete classroom: ' + err.message);
        }
    };

    const handleLeaveClassroom = async () => {
        setModal(null);
        try {
            await apiLeaveClassroom(id);
            router.push('/classroom');
        } catch (err) {
            console.error('Failed to leave classroom:', err.message);
            alert('Failed to leave classroom: ' + err.message);
        }
    };

    const handleRemoveMember = async () => {
        const memberId = modal?.payload?.memberId;
        if (!memberId) return;
        setModal(null);
        setRemovingMemberId(memberId);
        try {
            await apiRemoveMember(id, memberId);
            await refreshClassroom();
        } catch (err) {
            console.error('Failed to remove member:', err.message);
            alert('Failed to remove member: ' + err.message);
        } finally {
            setRemovingMemberId(null);
        }
    };

    // Role-aware nav links & tabs
    const navLinks = user?.role === 'ADMIN' ? ADMIN_LINKS : (user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS);
    const tabs = user?.role === 'TEACHER' ? TEACHER_TABS : STUDENT_TABS;

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (dataLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center space-y-3">
                    <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-dark-400 text-sm">Loading classroom...</p>
                </div>
            </div>
        );
    }

    if (!classroom || fetchError) {
        return (
            <SidebarLayout links={navLinks} breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Classroom' }]}>
                <div className="glass-card text-center py-16">
                    <p className="text-5xl mb-4">🏫</p>
                    <h2 className="text-xl font-bold mb-2">Classroom not found</h2>
                    <p className="text-dark-400 mb-6">{fetchError || 'This classroom may not exist or you may not be a member.'}</p>
                    <button onClick={() => router.push('/classroom')} className="btn-primary">Back to Classrooms</button>
                </div>
            </SidebarLayout>
        );
    }

    // Normalize data shapes from real API
    const classroomName = classroom.name || 'Classroom';
    const classroomCode = classroom.code || '------';
    const classroomSubject = classroom.course?.subject || classroom.customCourse || 'General';
    const teacherName =
        classroom.members?.find(m => m.userId === classroom.teacherId)?.user?.name ||
        classroom.teacher?.name ||
        'Instructor';
    const members = (classroom.members || []).map(m => ({
        id: m.userId || m.id,
        name: m.user?.name || 'Student',
        role: m.userId === classroom.teacherId ? 'TEACHER' : 'STUDENT',
        xp: m.user?.xp || 0,
        level: m.user?.level || 1,
        avatarUrl: m.user?.avatarUrl || null,
    }));
    const memberCount = members.length;

    const normalizedPosts = posts.map(p => ({
        id: p.id,
        authorName: p.author?.name || `User #${p.authorId}`,
        content: p.content,
        createdAt: p.createdAt,
        attachments: p.attachments || undefined,
    }));

    const classLeaderboard = [...members]
        .filter(m => m.role !== 'TEACHER')
        .sort((a, b) => b.xp - a.xp)
        .map((m, i) => ({ ...m, rank: i + 1 }));

    const podiumColors = [
        { bg: 'from-amber-400 to-yellow-600', ring: 'ring-amber-400/30', icon: '👑' },
        { bg: 'from-slate-300 to-slate-500', ring: 'ring-slate-400/30', icon: '🥈' },
        { bg: 'from-amber-600 to-amber-800', ring: 'ring-amber-700/30', icon: '🥉' },
    ];

    return (
        <>
            {/* ── Confirmation Modals ────────────────────────── */}
            {modal?.type === 'delete-classroom' && (
                <ConfirmModal
                    title="Delete Classroom"
                    message={`Permanently delete "${classroomName}"? All posts and member records will be removed. This cannot be undone.`}
                    confirmLabel="Delete Classroom"
                    type="danger"
                    onConfirm={handleDeleteClassroom}
                    onCancel={() => setModal(null)}
                />
            )}
            {modal?.type === 'leave' && (
                <ConfirmModal
                    title="Leave Classroom"
                    message={`Are you sure you want to leave "${classroomName}"? You'll need the class code to rejoin.`}
                    confirmLabel="Leave Classroom"
                    type="danger"
                    onConfirm={handleLeaveClassroom}
                    onCancel={() => setModal(null)}
                />
            )}
            {modal?.type === 'remove-member' && (
                <ConfirmModal
                    title="Remove Member"
                    message={`Remove "${modal.payload?.memberName}" from this classroom?`}
                    confirmLabel="Remove"
                    type="danger"
                    onConfirm={handleRemoveMember}
                    onCancel={() => setModal(null)}
                />
            )}
            {modal?.type === 'delete-quiz' && (
                <ConfirmModal
                    title="Delete Quiz"
                    message={`Delete "${modal.payload?.quizTitle}"? This cannot be undone.`}
                    confirmLabel="Delete Quiz"
                    type="danger"
                    onConfirm={handleDeleteModule}
                    onCancel={() => setModal(null)}
                />
            )}

            <SidebarLayout
                links={navLinks}
                breadcrumbs={[
                    { label: 'Home', href: '/' },
                    { label: 'Classrooms', href: '/classroom' },
                    { label: classroomName },
                ]}
            >
                <div className="space-y-6">
                    {/* Classroom Header */}
                    <div className="flex items-start justify-between gap-4 animate-fade-in">
                        <div className="flex items-center gap-4 min-w-0">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold text-2xl shrink-0">
                                {classroomName.charAt(0)}
                            </div>
                            <div className="min-w-0">
                                <h1 className="text-3xl font-black truncate">{classroomName}</h1>
                                <div className="flex items-center gap-3 text-sm text-dark-400 mt-1 flex-wrap">
                                    <span className="badge bg-dark-700 text-dark-300 !py-0.5 !px-2 !text-[10px] font-mono">{classroomCode}</span>
                                    <span>{memberCount} members</span>
                                    <span>•</span>
                                    <span>{teacherName}</span>
                                    <span className="badge-level !text-[10px]">{classroomSubject}</span>
                                </div>
                            </div>
                        </div>

                        {/* Teacher: Delete button | Student: Leave button */}
                        {isTeacher && classroom.teacherId === user.id ? (
                            <button
                                onClick={() => setModal({ type: 'delete-classroom' })}
                                className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all"
                                title="Delete this classroom"
                            >
                                🗑️ Delete Class
                            </button>
                        ) : (
                            <button
                                onClick={() => setModal({ type: 'leave' })}
                                className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 transition-all"
                                title="Leave this classroom"
                            >
                                🚪 Leave Class
                            </button>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 border-b border-white/5 -mx-6 px-6 overflow-x-auto">
                        {tabs.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all duration-200 whitespace-nowrap ${activeTab === tab
                                    ? 'border-primary-500 text-primary-400'
                                    : 'border-transparent text-dark-400 hover:text-dark-200 hover:border-dark-600'
                                    }`}
                            >
                                {tab === 'Stream' && '💬 '}
                                {tab === 'Quizzes' && '📝 '}
                                {tab === 'Members' && '👥 '}
                                {tab === 'Leaderboard' && '🏆 '}
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'Leaderboard' ? (
                        <div className="space-y-8 max-w-3xl mx-auto">
                            <div className="text-center">
                                <h2 className="text-2xl font-black mb-1">
                                    🏆 <span className="text-gradient">Class Rankings</span>
                                </h2>
                                <p className="text-dark-400 text-sm">Top students in {classroomName} ranked by XP</p>
                            </div>

                            {classLeaderboard.length >= 3 && (
                                <div className="flex items-end justify-center gap-4 md:gap-6 pt-6 pb-2">
                                    {[1, 0, 2].map((podiumIdx) => {
                                        const student = classLeaderboard[podiumIdx];
                                        if (!student) return null;
                                        const config = podiumColors[podiumIdx];
                                        const heights = ['h-28', 'h-20', 'h-16'];
                                        const sizes = ['w-20 h-20', 'w-16 h-16', 'w-16 h-16'];
                                        return (
                                            <div key={student.id} className="flex flex-col items-center gap-2 animate-bounce-in" style={{ animationDelay: `${podiumIdx * 0.15}s` }}>
                                                <div className={`${sizes[podiumIdx]} rounded-full bg-gradient-to-br ${config.bg} p-0.5 ring-3 ${config.ring} shadow-xl`}>
                                                    <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center">
                                                        <span className="text-lg font-black">{student.name.charAt(0)}</span>
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-sm">{config.icon}</p>
                                                    <p className="font-bold text-xs leading-tight max-w-[80px] truncate">{student.name}</p>
                                                    <p className="text-warning font-bold text-xs mt-0.5">⚡ {(student.xp || 0).toLocaleString()}</p>
                                                </div>
                                                <div className={`w-16 md:w-20 ${heights[podiumIdx]} rounded-t-lg bg-gradient-to-t ${config.bg} opacity-25`} />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="glass-card">
                                <h3 className="font-bold text-lg mb-4">Full Rankings</h3>
                                <div className="space-y-2">
                                    {classLeaderboard.length === 0 ? (
                                        <p className="text-dark-400 text-center py-8">No students yet.</p>
                                    ) : classLeaderboard.map((student, i) => {
                                        const isYou = student.id === user.id;
                                        return (
                                            <div key={student.id} className="animate-stagger-fade" style={{ '--stagger-index': i }}>
                                                <div className={`flex items-center justify-between p-3 rounded-xl transition-all ${isYou
                                                    ? 'bg-primary-500/10 border border-primary-500/30'
                                                    : 'bg-dark-800/30 border border-dark-700/50 hover:bg-dark-800/50'
                                                    }`}>
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${i < 3 ? 'bg-gradient-to-br from-amber-400 to-yellow-600 text-dark-900' : 'bg-dark-700 text-dark-300'}`}>{i + 1}</div>
                                                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${isYou ? 'bg-gradient-to-br from-primary-400 to-accent-400' : 'bg-gradient-to-br from-dark-500 to-dark-700'}`}>{student.name.charAt(0)}</div>
                                                        <p className="font-semibold text-sm">{student.name}{isYou && <span className="text-primary-400 text-xs ml-2">← You</span>}</p>
                                                    </div>
                                                    <div className="badge-xp text-[10px]">⚡ {(student.xp || 0).toLocaleString()} XP</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="grid lg:grid-cols-3 gap-8">
                            {/* Main Content Area */}
                            <div className="lg:col-span-2">
                                {activeTab === 'Stream' && (
                                    <ClassroomStream
                                        posts={normalizedPosts}
                                        onCreatePost={handleCreatePost}
                                        userRole={user.role}
                                    />
                                )}

                                {activeTab === 'Quizzes' && (
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <h2 className="text-xl font-bold">Class Quizzes</h2>
                                            {isTeacher && !editingQuiz && (
                                                <button
                                                    onClick={() => setShowCreator(!showCreator)}
                                                    className="btn-primary text-sm py-2"
                                                >
                                                    {showCreator ? 'Cancel' : '+ Create Custom Quiz'}
                                                </button>
                                            )}
                                        </div>

                                        {/* Create Form */}
                                        {showCreator && !editingQuiz && isTeacher && (
                                            <div className="mb-8 p-6 rounded-2xl bg-primary-500/5 border border-primary-500/10">
                                                <ModuleCreator
                                                    courseId={classroom.courseId}
                                                    onSave={handleSaveModule}
                                                    onCancel={() => setShowCreator(false)}
                                                />
                                            </div>
                                        )}

                                        {/* Edit Form */}
                                        {editingQuiz && isTeacher && (
                                            <div className="mb-8 p-6 rounded-2xl bg-accent-500/5 border border-accent-500/20">
                                                <ModuleCreator
                                                    courseId={classroom.courseId}
                                                    initialData={editingQuiz}
                                                    onSave={handleUpdateModule}
                                                    onCancel={() => setEditingQuiz(null)}
                                                />
                                            </div>
                                        )}

                                        {classroom?.course?.modules?.filter(m => m.type === 'QUIZ').length > 0 ? (
                                            classroom.course.modules
                                                .filter(m => m.type === 'QUIZ')
                                                .map((quiz, i) => (
                                                    <div key={quiz.id} className="animate-stagger-fade" style={{ '--stagger-index': i }}>
                                                        <div className={`glass-card flex items-center justify-between group transition-opacity ${deletingId === quiz.id ? 'opacity-40' : ''}`}>
                                                            <div className="flex items-center gap-4 min-w-0">
                                                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-primary-500/20 shrink-0">📝</div>
                                                                <div className="min-w-0">
                                                                    <h3 className="font-bold text-lg group-hover:text-primary-400 transition-colors truncate">{quiz.title}</h3>
                                                                    <div className="flex items-center gap-3 text-xs text-dark-400 mt-1">
                                                                        <span>{quiz.content?.questions?.length || 0} questions</span>
                                                                        {!isTeacher && (
                                                                            <>
                                                                                <span>•</span>
                                                                                <span className="text-amber-400 font-semibold">+{quiz.xpReward} XP</span>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0 ml-4">
                                                                {/* Teacher: Edit + Delete */}
                                                                {isTeacher && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => { setEditingQuiz(quiz); setShowCreator(false); }}
                                                                            className="p-2 rounded-lg text-dark-400 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
                                                                            title="Edit quiz"
                                                                        >
                                                                            ✏️
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setModal({ type: 'delete-quiz', payload: { quizId: quiz.id, quizTitle: quiz.title } })}
                                                                            disabled={deletingId === quiz.id}
                                                                            className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                                                                            title="Delete quiz"
                                                                        >
                                                                            {deletingId === quiz.id ? '⏳' : '🗑️'}
                                                                        </button>
                                                                    </>
                                                                )}
                                                                <Link
                                                                    href={`/quiz/${quiz.id}?from=/classroom/${id}`}
                                                                    className="btn-primary !py-2 !px-4 text-sm"
                                                                >
                                                                    ▶ Start
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                        ) : (
                                            <div className="glass-card text-center py-12">
                                                <p className="text-4xl mb-3">📝</p>
                                                <h4 className="font-bold text-lg mb-1">No quizzes available</h4>
                                                <p className="text-dark-400 text-sm">Quizzes will appear here once your teacher adds them to the course.</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'Members' && (
                                    <div className="space-y-3">
                                        <h2 className="text-xl font-bold mb-4">Class Members ({memberCount})</h2>
                                        {members.length === 0 ? (
                                            <p className="text-dark-400 text-center py-8">No members yet.</p>
                                        ) : members.map((member, i) => (
                                            <div key={member.id} className={`animate-stagger-fade transition-opacity ${removingMemberId === member.id ? 'opacity-30' : ''}`} style={{ '--stagger-index': i }}>
                                                <div className="glass-card !p-4 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${member.role === 'TEACHER'
                                                            ? 'bg-gradient-to-br from-accent-400 to-accent-600'
                                                            : 'bg-gradient-to-br from-primary-400 to-primary-600'
                                                            }`}>
                                                            {member.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold">
                                                                {member.name}
                                                                {member.id === user.id && <span className="text-primary-400 text-xs ml-2">(You)</span>}
                                                            </p>
                                                            <p className="text-dark-500 text-xs">{member.role === 'TEACHER' ? 'Instructor' : 'Student'}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="badge-xp text-[10px]">{(member.xp || 0).toLocaleString()} XP</div>
                                                        {member.role === 'TEACHER' && (
                                                            <div className="badge bg-accent-500/20 text-accent-400 border border-accent-500/30 text-[10px]">Teacher</div>
                                                        )}
                                                        {/* Teacher: Remove member button (not shown for self or other teachers) */}
                                                        {isTeacher && member.role !== 'TEACHER' && member.id !== user.id && (
                                                            <button
                                                                onClick={() => setModal({
                                                                    type: 'remove-member',
                                                                    payload: { memberId: member.id, memberName: member.name }
                                                                })}
                                                                disabled={removingMemberId === member.id}
                                                                className="p-1.5 rounded-lg text-dark-500 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm"
                                                                title={`Remove ${member.name}`}
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Right Sidebar */}
                            <div className="space-y-6">
                                <div className="glass-card space-y-4">
                                    <h3 className="font-bold text-lg">About this Class</h3>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex items-center justify-between">
                                            <span className="text-dark-400">Subject</span>
                                            <span className="font-semibold">{classroomSubject}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-dark-400">Teacher</span>
                                            <span className="font-semibold">{teacherName}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-dark-400">Students</span>
                                            <span className="font-semibold">{memberCount}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-dark-400">Class Code</span>
                                            <span className="font-mono font-bold text-primary-400">{classroomCode}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="glass-card space-y-3">
                                    <h3 className="font-bold text-sm text-dark-400 uppercase tracking-wider">Recent Activity</h3>
                                    <div className="space-y-2 text-sm">
                                        {normalizedPosts.slice(0, 3).map((post, i) => (
                                            <div key={i} className="flex items-center gap-2 text-dark-300">
                                                <span className="text-xs">💬</span>
                                                <span className="truncate">{post.authorName}: {post.content.substring(0, 40)}...</span>
                                            </div>
                                        ))}
                                        {normalizedPosts.length === 0 && (
                                            <p className="text-dark-500 text-xs">No recent activity</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </SidebarLayout>
        </>
    );
}
