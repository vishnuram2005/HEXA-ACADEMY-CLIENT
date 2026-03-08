'use client';

/**
 * Course Browsing Page — filterable grid of all available courses.
 * Shows "Enroll" for unenrolled courses, "View Course" for enrolled ones.
 * All course data fetched from the database via API.
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import SidebarLayout from '@/components/ui/SidebarLayout';
import CourseCard from '@/components/ui/CourseCard';
import { apiGetCourses, apiGetMyCourses, apiEnrollCourse } from '@/services/api';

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

export default function CoursesPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [activeSubject, setActiveSubject] = useState('All');
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [courses, setCourses] = useState([]);
    const [enrolledIds, setEnrolledIds] = useState(new Set());
    const [dataLoading, setDataLoading] = useState(true);

    useEffect(() => {
        if (!loading && !user) router.push('/');
    }, [user, loading, router]);

    // Fetch all courses + enrolled course IDs
    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const [coursesRes, myRes] = await Promise.all([
                    apiGetCourses(),
                    apiGetMyCourses(),
                ]);
                setCourses(coursesRes.data.courses || []);
                const myCourses = myRes.data.courses || [];
                setEnrolledIds(new Set(myCourses.map(c => c.id)));
            } catch (err) {
                console.error('Failed to fetch courses:', err);
            } finally {
                setDataLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const handleEnroll = async (courseId) => {
        await apiEnrollCourse(courseId);
        setEnrolledIds(prev => new Set([...prev, courseId]));
    };

    const subjects = ['All', ...Array.from(new Set(courses.map(c => c.subject)))];

    const filtered = courses.filter(course => {
        const matchesSubject = activeSubject === 'All' || course.subject === activeSubject;
        const matchesSearch = course.title.toLowerCase().includes(search.toLowerCase()) ||
            course.subject.toLowerCase().includes(search.toLowerCase());
        return matchesSubject && matchesSearch;
    });

    const totalModules = courses.reduce((a, c) => a + (c._count?.modules || c.modulesCount || 0), 0);

    const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';
    const navLinks = user?.role === 'ADMIN' ? ADMIN_LINKS : (user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <SidebarLayout
            links={navLinks}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Courses' }]}
        >
            <div className="space-y-8">
                {/* Header */}
                <section className="animate-fade-in">
                    <h1 className="text-4xl font-black mb-2">
                        Explore <span className="text-gradient">Courses</span>
                    </h1>
                    <p className="text-dark-400 font-medium">
                        Browse {courses.length} courses across {subjects.length - 1} subjects.{!isTeacher && ' Earn XP as you master each module.'}
                    </p>
                </section>

                {/* Search & Filters */}
                <section className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <div className="relative flex-1 max-w-md">
                        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            id="course-search"
                            type="text"
                            placeholder="Search courses..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="input-field pl-12 focus:ring-2 focus:ring-primary-500 focus:shadow-lg focus:shadow-primary-500/10"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {subjects.map(subject => (
                            <button
                                key={subject}
                                onClick={() => setActiveSubject(subject)}
                                className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${activeSubject === subject
                                    ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/25'
                                    : 'bg-dark-800/50 border-dark-600 text-dark-300 hover:border-primary-500/50 hover:text-white'
                                    }`}
                            >
                                {subject}
                            </button>
                        ))}
                    </div>
                </section>

                {/* View Toggle */}
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-primary-500/20 text-primary-400' : 'text-dark-500 hover:text-white'}`}
                        title="Grid view"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-primary-500/20 text-primary-400' : 'text-dark-500 hover:text-white'}`}
                        title="List view"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                {dataLoading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filtered.length > 0 ? (
                    viewMode === 'grid' ? (
                        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map((course, i) => (
                                <div key={course.id} className="animate-stagger-fade" style={{ '--stagger-index': i }}>
                                    <CourseCard
                                        course={course}
                                        enrolled={enrolledIds.has(course.id)}
                                        onEnroll={handleEnroll}
                                    />
                                </div>
                            ))}
                        </section>
                    ) : (
                        <section className="space-y-3">
                            {filtered.map((course, i) => {
                                const modulesCount = course._count?.modules || course.modulesCount || 0;
                                const xpReward = modulesCount * 25;
                                const isEnrolled = enrolledIds.has(course.id);
                                return (
                                    <div key={course.id} className="glass-card !p-4 flex items-center gap-5 animate-stagger-fade group" style={{ '--stagger-index': i }}>
                                        <div className="w-20 h-14 rounded-xl overflow-hidden shrink-0 bg-dark-700">
                                            <div className="w-full h-full flex items-center justify-center text-2xl">📘</div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-lg leading-tight group-hover:text-primary-400 transition-colors truncate">{course.title}</h3>
                                            <p className="text-dark-400 text-xs mt-1">{course.subject} • Grade {course.grade} • {modulesCount} modules</p>
                                        </div>
                                        {!isTeacher && <div className="badge-xp text-[10px] shrink-0">+{xpReward} XP</div>}
                                        {isEnrolled ? (
                                            <a href={`/courses/${course.id}`} className="btn-primary !py-2 !px-4 text-sm shrink-0">View</a>
                                        ) : (
                                            <button
                                                onClick={() => handleEnroll(course.id)}
                                                className="!py-2 !px-4 text-sm shrink-0 font-bold rounded-xl border-2 border-primary-500 text-primary-400 hover:bg-primary-500 hover:text-white transition-all"
                                            >
                                                Enroll
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </section>
                    )
                ) : (
                    <section className="glass-card text-center py-16">
                        <p className="text-5xl mb-4">🔍</p>
                        <h3 className="text-xl font-bold mb-2">No courses found</h3>
                        <p className="text-dark-400">Try adjusting your search or filter.</p>
                    </section>
                )}

                {/* Stats Footer */}
                <section className="flex items-center justify-center gap-8 py-8 text-dark-500 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-primary-400 font-bold">{courses.length}</span> Courses
                    </div>
                    <div className="w-1 h-1 rounded-full bg-dark-600" />
                    <div className="flex items-center gap-2">
                        <span className="text-accent-400 font-bold">{totalModules}</span> Total Modules
                    </div>
                    <div className="w-1 h-1 rounded-full bg-dark-600" />
                    <div className="flex items-center gap-2">
                        <span className="text-success font-bold">{enrolledIds.size}</span> Enrolled
                    </div>
                </section>
            </div>
        </SidebarLayout>
    );
}
