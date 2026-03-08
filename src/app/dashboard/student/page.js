'use client';

/**
 * Student Dashboard — All analytics and stats from the database.
 * Charts: Quiz Accuracy (bar), XP Activity (line), Skill Mastery (radar), Course Completion (pie).
 * All data driven by real progress records in the DB.
 */

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import SidebarLayout from '@/components/ui/SidebarLayout';
import StatsCard from '@/components/ui/StatsCard';
import CourseCard from '@/components/ui/CourseCard';
import XPBar from '@/components/gamification/XPBar';
import AchievementBadge from '@/components/gamification/AchievementBadge';
import { ProgressPieChart, PerformanceBarChart, SkillRadarChart, XPLineChart } from '@/components/charts/Charts';
import { apiGetMyCourses, apiGetAchievements, apiGetAnalytics, apiGetProfileStats } from '@/services/api';

const STUDENT_LINKS = [
    { href: '/dashboard/student', label: 'Dashboard', icon: '📊' },
    { href: '/courses', label: 'Courses', icon: '📚' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/classroom', label: 'Classroom', icon: '🏫' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

const CHART_OPTIONS = [
    { key: 'bar', label: '📈 Quiz Accuracy' },
    { key: 'line', label: '⚡ XP Activity' },
    { key: 'radar', label: '🎯 Skill Mastery' },
    { key: 'pie', label: '📊 Course Completion' },
];

// Fallback data when the user has no activity yet
const EMPTY_QUIZ_DATA = [{ name: 'No quizzes yet', score: 0 }];
const EMPTY_WEEKLY_XP = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => ({ date: d, xp: 0 }));
const EMPTY_SKILL_DATA = [
    { subject: 'Physics', score: 0 },
    { subject: 'Math', score: 0 },
    { subject: 'Chemistry', score: 0 },
    { subject: 'Biology', score: 0 },
    { subject: 'CS', score: 0 },
];
const EMPTY_PIE_DATA = [{ name: 'No courses yet', value: 0 }];

export default function StudentDashboard() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [selectedChart, setSelectedChart] = useState('bar');
    const [courses, setCourses] = useState([]);
    const [achievements, setAchievements] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [profileStats, setProfileStats] = useState(null);
    const [dataLoading, setDataLoading] = useState(true);

    useEffect(() => {
        if (!loading && (!user || user.role !== 'STUDENT')) {
            router.push('/');
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const [coursesRes, achievementsRes, analyticsRes, statsRes] = await Promise.all([
                    apiGetMyCourses(),
                    apiGetAchievements(),
                    apiGetAnalytics(),
                    apiGetProfileStats(),
                ]);
                setCourses(coursesRes.data.courses || []);
                setAchievements(achievementsRes.data.achievements || []);
                setAnalytics(analyticsRes.data);
                setProfileStats(statsRes.data);
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            } finally {
                setDataLoading(false);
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

    // Build safe chart data from analytics (fallback to empty if no data)
    const quizData = analytics?.quizScores?.length > 0 ? analytics.quizScores : EMPTY_QUIZ_DATA;
    const weeklyXP = analytics?.weeklyXP?.length > 0 ? analytics.weeklyXP : EMPTY_WEEKLY_XP;
    const skillData = analytics?.subjectMastery?.length > 0 ? analytics.subjectMastery : EMPTY_SKILL_DATA;
    const pieData = analytics?.courseCompletion?.length > 0 ? analytics.courseCompletion : EMPTY_PIE_DATA;

    // Build course progress map for CourseCard progress bars
    const progressMap = {};
    for (const cp of (profileStats?.courseProgress || [])) {
        progressMap[cp.courseId] = cp;
    }

    const sidebarStats = [
        { label: 'XP', value: (user.xp || 0).toLocaleString(), color: 'text-warning' },
        { label: 'Level', value: user.level || 1, color: 'text-primary-400' },
    ];

    const renderChart = () => {
        switch (selectedChart) {
            case 'bar':
                return <PerformanceBarChart data={quizData} title="📈 Quiz Accuracy" />;
            case 'line':
                return <XPLineChart data={weeklyXP} title="⚡ XP Activity This Week" />;
            case 'radar':
                return <SkillRadarChart data={skillData} title="🎯 Skill Mastery by Subject" />;
            case 'pie':
                return <ProgressPieChart data={pieData} title="📊 Course Completion %" />;
            default:
                return <PerformanceBarChart data={quizData} title="📈 Quiz Accuracy" />;
        }
    };

    return (
        <SidebarLayout
            links={STUDENT_LINKS}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Student Dashboard' }]}
            stats={sidebarStats}
        >
            <div className="space-y-10">
                {/* Welcome Header */}
                <section className="animate-fade-in">
                    <h1 className="text-4xl font-black mb-2">
                        Welcome, <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">{user.name}</span>
                    </h1>
                    <p className="text-dark-400 font-medium">
                        You&apos;ve earned <span className="text-primary-400">{(user.xp || 0).toLocaleString()} XP</span> so far.
                        {profileStats?.streakDays > 0 && (
                            <span className="ml-2 text-warning font-bold">🔥 {profileStats.streakDays}-day streak!</span>
                        )}
                    </p>
                </section>

                {/* Top Row: XP Bar + Stats */}
                <section className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <XPBar xp={user.xp || 0} level={user.level || 1} title={user.title || 'Newcomer'} />
                    </div>
                    <div className="lg:col-span-4 grid grid-cols-2 gap-4">
                        <StatsCard icon="📚" value={profileStats?.enrolledCourses ?? courses.length ?? 0} label="Courses" color="accent" />
                        <StatsCard icon="📝" value={profileStats?.quizzesDone ?? 0} label="Quizzes Done" color="primary" />
                    </div>
                </section>

                {/* Weekly XP Quick Strip */}
                {profileStats?.courseProgress !== undefined && (
                    <section className="glass-card !p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-bold text-sm">⚡ This Week&apos;s XP</h3>
                            <span className="text-warning font-bold text-sm">{profileStats?.weeklyXP ?? 0} XP</span>
                        </div>
                        <div className="flex items-end gap-1.5 h-16">
                            {weeklyXP.map((day, i) => {
                                const maxXP = Math.max(...weeklyXP.map(d => d.xp), 1);
                                const height = Math.max((day.xp / maxXP) * 100, 4);
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                        <div
                                            className="w-full rounded-t-md bg-gradient-to-t from-primary-500 to-accent-500 transition-all duration-500"
                                            style={{ height: `${height}%` }}
                                            title={`${day.xp} XP`}
                                        />
                                        <span className="text-[9px] text-dark-500">{day.date}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* My Courses */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold">My Courses</h2>
                        <button className="text-primary-400 hover:text-primary-300 font-bold text-sm" onClick={() => router.push('/courses')}>View All →</button>
                    </div>
                    {dataLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.slice(0, 3).map(course => (
                                <CourseCard
                                    key={course.id}
                                    course={course}
                                    enrolled={true}
                                    progress={progressMap[course.id]}
                                />
                            ))}
                            {courses.length === 0 && (
                                <p className="text-dark-500 col-span-3 text-center py-8">
                                    No courses yet. <button className="text-primary-400 underline" onClick={() => router.push('/courses')}>Browse courses</button>
                                </p>
                            )}
                        </div>
                    )}
                </section>

                {/* Analytics Section */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <h2 className="text-2xl font-bold">Analytics</h2>
                        <select
                            value={selectedChart}
                            onChange={(e) => setSelectedChart(e.target.value)}
                            className="input-field !w-auto !py-2 !px-4 text-sm font-semibold cursor-pointer"
                        >
                            {CHART_OPTIONS.map(opt => (
                                <option key={opt.key} value={opt.key}>{opt.label}</option>
                            ))}
                        </select>
                    </div>
                    {dataLoading ? (
                        <div className="glass-card flex items-center justify-center h-56">
                            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="animate-fade-in" key={selectedChart}>
                            {renderChart()}
                        </div>
                    )}
                </section>

                {/* Achievements */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold">Recent Achievements</h2>
                        <button className="text-primary-400 hover:text-primary-300 font-bold text-sm" onClick={() => router.push('/profile')}>View All →</button>
                    </div>
                    {dataLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {achievements.slice(0, 6).map((ach) => (
                                <AchievementBadge key={ach.id} achievement={ach} unlocked={ach.unlocked} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </SidebarLayout>
    );
}
