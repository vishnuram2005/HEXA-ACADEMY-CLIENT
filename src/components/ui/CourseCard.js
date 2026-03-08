'use client';

/**
 * Course Card Component.
 * Shows subject badge, title, module count, progress bar (if enrolled), and XP reward.
 * Supports enrollment: shows "Enroll Now" or "View Course" based on status.
 * Thumbnails are unique per course topic using Unsplash topic-specific photos.
 *
 * Props:
 *   - course: course object from DB
 *   - enrolled: boolean — whether the user is enrolled
 *   - onEnroll: async (courseId) => void — enrollment handler
 *   - progress: { completedMods, totalMods } — optional, for progress bar
 */

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

// ─── Unique Thumbnails Per Course Subject + Topic Keywords ───────────────────
// Each maps a keyword in the course title to a unique Unsplash photo.
const TITLE_THUMBNAIL_MAP = [
    // Physics
    { keywords: ['quantum', 'quantum mechanics', 'quantum world'], url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=400&h=200&fit=crop' },
    { keywords: ['relativity', 'special relativity', 'einstein'], url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&h=200&fit=crop' },
    { keywords: ['optics', 'light', 'waves'], url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=200&fit=crop' },
    { keywords: ['thermodynamics', 'heat', 'energy'], url: 'https://images.unsplash.com/photo-1504194104404-433180773017?w=400&h=200&fit=crop' },
    { keywords: ['electricity', 'electromagnetism', 'circuits'], url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop' },
    { keywords: ['mechanics', 'motion', 'force'], url: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&h=200&fit=crop' },
    { keywords: ['nuclear', 'atomic'], url: 'https://images.unsplash.com/photo-1539627831859-a911cf04d3cd?w=400&h=200&fit=crop' },
    // Math
    { keywords: ['calculus', 'derivatives', 'integration', 'limits'], url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=200&fit=crop' },
    { keywords: ['algebra', 'equations', 'polynomials'], url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=200&fit=crop' },
    { keywords: ['geometry', 'shapes', 'triangles'], url: 'https://images.unsplash.com/photo-1564939558297-fc396f18e5c7?w=400&h=200&fit=crop' },
    { keywords: ['statistics', 'probability'], url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=200&fit=crop' },
    // Chemistry
    { keywords: ['organic chemistry', 'organic'], url: 'https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=400&h=200&fit=crop' },
    { keywords: ['periodic', 'elements', 'atoms'], url: 'https://images.unsplash.com/photo-1532187875605-183e23241c2d?w=400&h=200&fit=crop' },
    { keywords: ['reactions', 'acids', 'bases'], url: 'https://images.unsplash.com/photo-1574482620811-1aa16ffe3c82?w=400&h=200&fit=crop' },
    { keywords: ['biochemistry', 'molecular'], url: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=400&h=200&fit=crop' },
    // Biology
    { keywords: ['genetics', 'dna', 'genes', 'heredity'], url: 'https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=400&h=200&fit=crop' },
    { keywords: ['cell', 'biology', 'anatomy', 'human biology'], url: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&h=200&fit=crop' },
    { keywords: ['ecology', 'environment', 'ecosystem'], url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=200&fit=crop' },
    { keywords: ['evolution', 'darwin'], url: 'https://images.unsplash.com/photo-1618044619888-009e412ff12a?w=400&h=200&fit=crop' },
    { keywords: ['microbiology', 'bacteria', 'virus'], url: 'https://images.unsplash.com/photo-1614308457632-3f0bf7e4f5ba?w=400&h=200&fit=crop' },
    // Computer Science
    { keywords: ['python', 'programming', 'coding'], url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=200&fit=crop' },
    { keywords: ['web', 'javascript', 'html'], url: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&h=200&fit=crop' },
    { keywords: ['algorithm', 'data structure'], url: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=400&h=200&fit=crop' },
    { keywords: ['machine learning', 'ai', 'artificial intelligence'], url: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&h=200&fit=crop' },
    // Earth Science / Geography
    { keywords: ['earth', 'geology', 'tectonic', 'volcano'], url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=200&fit=crop' },
    { keywords: ['geography', 'climate', 'weather'], url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&h=200&fit=crop' },
];

// Subject-level fallback thumbnails
const SUBJECT_IMAGES = {
    'Physics': 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&h=200&fit=crop',
    'Math': 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=200&fit=crop',
    'Biology': 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&h=200&fit=crop',
    'Chemistry': 'https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=400&h=200&fit=crop',
    'Computer Science': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=200&fit=crop',
    'Geography': 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&h=200&fit=crop',
    'Earth Science': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=200&fit=crop',
};

function getCourseThumbnail(course) {
    if (course.image) return course.image;
    const titleLower = (course.title || '').toLowerCase();
    // Check title-specific keywords first (most specific match wins)
    for (const entry of TITLE_THUMBNAIL_MAP) {
        if (entry.keywords.some(kw => titleLower.includes(kw))) {
            return entry.url;
        }
    }
    // Fallback to subject-level image
    return SUBJECT_IMAGES[course.subject] || 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=200&fit=crop';
}

const subjectColors = {
    'Physics': 'bg-primary-500/20 text-primary-400 border-primary-500/30',
    'Math': 'bg-accent-500/20 text-accent-400 border-accent-500/30',
    'Chemistry': 'bg-success/20 text-success border-success/30',
    'Biology': 'bg-warning/20 text-warning border-warning/30',
    'Computer Science': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    'Geography': 'bg-accent-500/20 text-accent-400 border-accent-500/30',
    'Earth Science': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export default function CourseCard({ course, enrolled = false, onEnroll, progress }) {
    const { user } = useAuth();
    const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

    const [enrolling, setEnrolling] = useState(false);
    const [justEnrolled, setJustEnrolled] = useState(false);

    const badgeColor = subjectColors[course.subject] || 'bg-dark-700 text-dark-300 border-dark-600';
    const modulesCount = course.modulesCount || course._count?.modules || course.modules?.length || 0;
    const xpReward = course.xpReward || course.modules?.reduce((sum, m) => sum + (m.xpReward || 0), 0) || modulesCount * 25;
    const image = getCourseThumbnail(course);
    const isEnrolled = enrolled || justEnrolled;

    // Progress bar values (from prop or course data)
    const completedMods = progress?.completedMods ?? 0;
    const totalMods = progress?.totalMods ?? modulesCount;
    const progressPct = totalMods > 0 ? Math.round((completedMods / totalMods) * 100) : 0;

    const handleEnroll = async () => {
        if (!onEnroll || enrolling) return;
        setEnrolling(true);
        try {
            await onEnroll(course.id);
            setJustEnrolled(true);
        } catch (err) {
            console.error('Enrollment failed:', err);
        } finally {
            setEnrolling(false);
        }
    };

    return (
        <div className="glass-card group overflow-hidden p-0 flex flex-col">
            {/* Thumbnail */}
            <div className="relative h-40 w-full overflow-hidden shrink-0">
                <img
                    src={image}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=200&fit=crop'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 to-transparent" />
                <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border backdrop-blur-md ${badgeColor}`}>
                    {course.subject}
                </div>
                {isEnrolled && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-success/20 text-success border border-success/30 backdrop-blur-md">
                        ✓ Enrolled
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1">
                <p className="text-dark-400 text-xs font-medium mb-1">Grade {course.grade}</p>
                <h3 className="text-lg font-bold leading-tight mb-3 group-hover:text-primary-400 transition-colors line-clamp-2">
                    {course.title}
                </h3>

                {/* Modules & XP row */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-xs text-dark-500">{modulesCount} Modules</span>
                    {!isTeacher && <div className="badge-xp text-[10px]">+{xpReward} XP</div>}
                </div>

                {/* ── Progress Bar (enrolled only) ── */}
                {isEnrolled && (
                    <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[10px] text-dark-400">
                            <span>{completedMods}/{totalMods} completed</span>
                            <span className="font-bold text-primary-400">{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-dark-700 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-700"
                                style={{ width: `${progressPct}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* CTA Button */}
                <div className="mt-4">
                    {isEnrolled ? (
                        <Link
                            href={`/courses/${course.id}`}
                            className="btn-primary w-full text-center py-2.5 text-sm block"
                        >
                            {progressPct === 100 ? '✅ Review Course' : progressPct > 0 ? '▶ Continue Course' : 'View Course'}
                        </Link>
                    ) : (
                        <button
                            onClick={handleEnroll}
                            disabled={enrolling}
                            className="w-full py-2.5 text-sm font-bold rounded-xl border-2 border-primary-500 text-primary-400 hover:bg-primary-500 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-wait"
                        >
                            {enrolling ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                                    Enrolling...
                                </span>
                            ) : '🎓 Enroll Now'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
