'use client';

/**
 * Course Detail Page — Inline viewer within SidebarLayout.
 * Fetches course + modules from DB. Allows opening module content inline.
 * Supports TEXT, QUIZ, PUZZLE, and SIMULATION module types.
 * On completion, awards XP via API and shows real-time feedback.
 */

import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState, useCallback } from 'react';
import SidebarLayout from '@/components/ui/SidebarLayout';
import Link from 'next/link';
import { apiGetCourse, apiCompleteModule, apiGetCourseProgress } from '@/services/api';

const STUDENT_LINKS = [
    { href: '/dashboard/student', label: 'Dashboard', icon: '📊' },
    { href: '/courses', label: 'Courses', icon: '📚' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/classroom', label: 'Classroom', icon: '🏫' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

const TEACHER_LINKS = [
    { href: '/dashboard/teacher', label: 'Dashboard', icon: '📊' },
    { href: '/courses', label: 'My Courses', icon: '📚' },
    { href: '/classroom', label: 'Classrooms', icon: '🏫' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

const ADMIN_LINKS = [
    { href: '/dashboard/admin', label: 'Dashboard', icon: '📊' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/profile', label: 'Settings', icon: '⚙️' },
];

const SUBJECT_COLORS = {
    'Physics': 'from-indigo-500 to-purple-600',
    'Math': 'from-fuchsia-500 to-pink-600',
    'Chemistry': 'from-emerald-500 to-teal-600',
    'Biology': 'from-amber-500 to-orange-600',
    'Computer Science': 'from-cyan-500 to-blue-600',
};

const TYPE_ICONS = { TEXT: '📖', QUIZ: '📝', PUZZLE: '🧩', SIMULATION: '🔬', VIDEO: '🎥' };

const TYPE_COLORS = {
    TEXT: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    QUIZ: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    PUZZLE: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/20',
    SIMULATION: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    VIDEO: 'bg-red-500/15 text-red-400 border-red-500/20',
};

// ─── XP Toast Notification ──────────────────────────────────

function XPToast({ toast, onClose }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed top-6 right-6 z-50 animate-bounce-in">
            <div className="glass-card !p-5 border-primary-500/40 shadow-2xl shadow-primary-500/20 min-w-[300px]">
                <div className="flex items-start gap-3">
                    <div className="text-3xl">{toast.leveledUp ? '🎉' : '⚡'}</div>
                    <div className="flex-1">
                        <p className="font-bold text-lg text-white">{toast.leveledUp ? 'Level Up!' : 'Module Complete!'}</p>
                        <p className="text-warning font-bold text-sm mt-0.5">+{toast.xpEarned} XP earned</p>
                        {toast.leveledUp && (
                            <p className="text-primary-400 text-sm mt-1">
                                You are now <strong>Level {toast.newLevel}</strong> — &ldquo;{toast.newTitle}&rdquo;
                            </p>
                        )}
                        <p className="text-dark-400 text-xs mt-1">Total: {toast.totalXP.toLocaleString()} XP</p>
                        {toast.newAchievements?.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-white/5">
                                {toast.newAchievements.map((a, i) => (
                                    <p key={i} className="text-accent-400 text-sm font-semibold">
                                        {a.icon} Achievement: {a.name}
                                    </p>
                                ))}
                            </div>
                        )}
                    </div>
                    <button onClick={onClose} className="text-dark-500 hover:text-white text-sm">✕</button>
                </div>
            </div>
        </div>
    );
}

// ─── Inline Module Renderers ─────────────────────────────────

function TextModule({ content, completed, onComplete, completing }) {
    return (
        <div className="space-y-6">
            <div className="prose prose-invert max-w-none">
                <p className="text-dark-200 leading-relaxed text-base whitespace-pre-line">{content.body}</p>
                {content.keyPoints && (
                    <div className="mt-6">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-primary-400 mb-3">Key Points</h4>
                        <ul className="space-y-2">
                            {content.keyPoints.map((point, i) => (
                                <li key={i} className="flex items-start gap-2 text-dark-300 text-sm">
                                    <span className="text-primary-400 mt-0.5">▸</span>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
            {!completed && (
                <button
                    onClick={() => onComplete()}
                    disabled={completing}
                    className="btn-primary w-full py-3 disabled:opacity-50"
                >
                    {completing ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Saving...
                        </span>
                    ) : '✅ Mark as Read'}
                </button>
            )}
            {completed && (
                <div className="text-center py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold text-sm">
                    ✅ Completed
                </div>
            )}
        </div>
    );
}

function QuizModule({ content, completed, onComplete, completing }) {
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(completed);

    const handleSelect = (qIdx, optIdx) => {
        if (submitted) return;
        setAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
    };

    const score = submitted
        ? content.questions.filter((q, i) => answers[i] === content.correctAnswers?.[i]).length
        : 0;
    const percentage = submitted ? Math.round((score / content.questions.length) * 100) : 0;

    const handleSubmit = async () => {
        setSubmitted(true);
        const s = content.questions.filter((q, i) => answers[i] === content.correctAnswers?.[i]).length;
        const pct = Math.round((s / content.questions.length) * 100);
        await onComplete({ score: pct });
    };

    return (
        <div className="space-y-6">
            {content.questions.map((q, qIdx) => {
                const selected = answers[qIdx];
                const correct = content.correctAnswers?.[qIdx];
                return (
                    <div key={qIdx} className="glass-card !p-5 space-y-3">
                        <p className="font-bold text-base">
                            <span className="text-primary-400 mr-2">Q{qIdx + 1}.</span>
                            {q.question}
                        </p>
                        <div className="grid gap-2">
                            {q.options.map((opt, oIdx) => {
                                let cls = 'border-dark-600 hover:border-primary-500/50 text-dark-300 hover:text-white';
                                if (submitted) {
                                    if (oIdx === correct) cls = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300';
                                    else if (oIdx === selected && oIdx !== correct) cls = 'border-red-500/50 bg-red-500/10 text-red-300';
                                } else if (selected === oIdx) {
                                    cls = 'border-primary-500 bg-primary-500/10 text-primary-300';
                                }
                                return (
                                    <button
                                        key={oIdx}
                                        onClick={() => handleSelect(qIdx, oIdx)}
                                        className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${cls}`}
                                    >
                                        <span className="font-bold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                                        {opt}
                                    </button>
                                );
                            })}
                        </div>
                        {submitted && selected !== undefined && (
                            <p className={`text-xs px-3 py-2 rounded-lg ${selected === correct ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                {q.explanation}
                            </p>
                        )}
                    </div>
                );
            })}
            {!submitted && !completed ? (
                <button
                    onClick={handleSubmit}
                    disabled={Object.keys(answers).length < content.questions.length || completing}
                    className="btn-primary w-full py-3 disabled:opacity-40"
                >
                    {completing ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Submitting...
                        </span>
                    ) : `Submit Answers (${Object.keys(answers).length}/${content.questions.length})`}
                </button>
            ) : submitted ? (
                <div className="glass-card !p-5 text-center">
                    <p className="text-3xl font-black text-primary-400">{score}/{content.questions.length}</p>
                    <p className="text-dark-400 text-sm mt-1">
                        {score === content.questions.length ? '🎉 Perfect Score!' : score > content.questions.length / 2 ? '👍 Good effort!' : '📚 Keep studying!'}
                    </p>
                    {completed && <p className="text-emerald-400 text-xs mt-2 font-semibold">✅ Completed</p>}
                </div>
            ) : null}
        </div>
    );
}

function PuzzleModule({ content, completed, onComplete, completing }) {
    const [selected, setSelected] = useState({});
    const [checked, setChecked] = useState(completed);

    const handleMatch = (term, def) => {
        if (checked) return;
        setSelected(prev => ({ ...prev, [term]: def }));
    };

    const score = checked
        ? content.pairs.filter(p => selected[p.term] === p.definition).length
        : 0;
    const percentage = checked ? Math.round((score / content.pairs.length) * 100) : 0;

    const handleCheck = async () => {
        setChecked(true);
        const s = content.pairs.filter(p => selected[p.term] === p.definition).length;
        const pct = Math.round((s / content.pairs.length) * 100);
        await onComplete({ score: pct });
    };

    return (
        <div className="space-y-6">
            <p className="text-dark-300 text-sm">{content.instruction || 'Match each term with its correct definition.'}</p>
            <div className="grid md:grid-cols-2 gap-6">
                {/* Terms */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-fuchsia-400">Terms</h4>
                    {content.pairs.map((pair, i) => (
                        <div key={i} className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${selected[pair.term] ? 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-300' : 'border-dark-600 text-dark-200'}`}>
                            {pair.term}
                            {selected[pair.term] && (
                                <span className="block text-xs font-normal text-dark-400 mt-1">→ {selected[pair.term]}</span>
                            )}
                        </div>
                    ))}
                </div>
                {/* Definitions */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-accent-400">Definitions</h4>
                    {content.shuffledDefinitions.map((def, i) => {
                        const isUsed = Object.values(selected).includes(def);
                        const activeTerm = content.pairs.find(p => !selected[p.term])?.term;
                        return (
                            <button
                                key={i}
                                onClick={() => activeTerm && handleMatch(activeTerm, def)}
                                disabled={isUsed || checked}
                                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${isUsed ? 'opacity-40 border-dark-700' : 'border-dark-600 text-dark-300 hover:border-accent-500/50 hover:text-white cursor-pointer'}`}
                            >
                                {def}
                            </button>
                        );
                    })}
                </div>
            </div>
            {!checked && !completed ? (
                <button
                    onClick={handleCheck}
                    disabled={Object.keys(selected).length < content.pairs.length || completing}
                    className="btn-primary w-full py-3 disabled:opacity-40"
                >
                    {completing ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Saving...
                        </span>
                    ) : `Check Matches (${Object.keys(selected).length}/${content.pairs.length})`}
                </button>
            ) : checked ? (
                <div className="glass-card !p-5 text-center">
                    <p className="text-3xl font-black text-fuchsia-400">{score}/{content.pairs.length}</p>
                    <p className="text-dark-400 text-sm mt-1">matches correct</p>
                    {completed && <p className="text-emerald-400 text-xs mt-2 font-semibold">✅ Completed</p>}
                </div>
            ) : null}
        </div>
    );
}

function SimulationModule({ content, completed, onComplete, completing }) {
    const [step, setStep] = useState(0);
    const currentStep = content.steps[step];
    const progress = ((step + 1) / content.steps.length) * 100;
    const isLastStep = step === content.steps.length - 1;

    return (
        <div className="space-y-6">
            <p className="text-dark-300 text-sm">{content.description}</p>

            {/* Progress */}
            <div className="space-y-1">
                <div className="flex justify-between text-xs text-dark-400">
                    <span>Step {step + 1} of {content.steps.length}</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
            </div>

            {/* Current Step */}
            <div className="glass-card !p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                        {step + 1}
                    </div>
                    <h4 className="font-bold text-lg">{currentStep.title}</h4>
                </div>
                <p className="text-dark-200 leading-relaxed">{currentStep.body}</p>
                {currentStep.formula && (
                    <div className="px-4 py-3 rounded-xl bg-dark-800 border border-emerald-500/20 font-mono text-emerald-300 text-center text-lg">
                        {currentStep.formula}
                    </div>
                )}
                {currentStep.observation && (
                    <div className="px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
                        💡 <strong>Observation:</strong> {currentStep.observation}
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => setStep(s => Math.max(0, s - 1))}
                    disabled={step === 0}
                    className="flex-1 py-2.5 rounded-xl border border-dark-600 text-dark-300 hover:text-white transition-all disabled:opacity-30 text-sm font-semibold"
                >
                    ← Previous
                </button>
                {isLastStep && !completed ? (
                    <button
                        onClick={() => onComplete()}
                        disabled={completing}
                        className="flex-1 btn-primary py-2.5 text-sm disabled:opacity-40"
                    >
                        {completing ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Saving...
                            </span>
                        ) : '✅ Complete Simulation'}
                    </button>
                ) : isLastStep && completed ? (
                    <div className="flex-1 text-center py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold text-sm">
                        ✅ Completed
                    </div>
                ) : (
                    <button
                        onClick={() => setStep(s => Math.min(content.steps.length - 1, s + 1))}
                        className="flex-1 btn-primary py-2.5 text-sm"
                    >
                        Next →
                    </button>
                )}
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────

export default function CourseDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, loading, refreshUser } = useAuth();
    const [course, setCourse] = useState(null);
    const [activeModule, setActiveModule] = useState(null);
    const [pageLoading, setPageLoading] = useState(true);
    const [completedIds, setCompletedIds] = useState(new Set());
    const [completing, setCompleting] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (!loading && !user) router.push('/');
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        const fetchCourse = async () => {
            try {
                const [courseRes, progressRes] = await Promise.all([
                    apiGetCourse(id),
                    apiGetCourseProgress(id),
                ]);
                setCourse(courseRes.data.course);
                setCompletedIds(new Set(progressRes.data.completedModuleIds || []));
            } catch (err) {
                console.error('Failed to fetch course:', err);
            } finally {
                setPageLoading(false);
            }
        };
        fetchCourse();
    }, [user, id]);

    const handleComplete = useCallback(async (moduleId, data = {}) => {
        setCompleting(true);
        try {
            const res = await apiCompleteModule(moduleId, data);
            const result = res.data;

            if (!result.alreadyCompleted) {
                // Update completed set
                setCompletedIds(prev => new Set([...prev, moduleId]));

                // Show XP toast
                setToast({
                    xpEarned: result.xpEarned,
                    totalXP: result.totalXP,
                    leveledUp: result.leveledUp,
                    newLevel: result.newLevel,
                    newTitle: result.newTitle,
                    newAchievements: result.newAchievements,
                });

                // Refresh the user in AuthContext so sidebar stats update
                if (refreshUser) refreshUser();
            }
        } catch (err) {
            console.error('Failed to complete module:', err);
        } finally {
            setCompleting(false);
        }
    }, [refreshUser]);

    if (loading || !user || pageLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const navLinks = user?.role === 'ADMIN' ? ADMIN_LINKS : (user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS);

    if (!course) {
        return (
            <SidebarLayout links={navLinks} breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Courses', href: '/courses' }, { label: 'Not Found' }]}>
                <div className="text-center py-20">
                    <p className="text-6xl mb-6">🔍</p>
                    <h1 className="text-3xl font-black mb-3">Course Not Found</h1>
                    <p className="text-dark-400 mb-8">The course you&apos;re looking for doesn&apos;t exist.</p>
                    <Link href="/courses" className="btn-primary">Browse Courses</Link>
                </div>
            </SidebarLayout>
        );
    }

    const modules = course.modules || [];
    const textModules = modules.filter(m => m.type === 'TEXT');
    const totalXP = modules.reduce((a, m) => a + (m.xpReward || 0), 0);
    const completedCount = modules.filter(m => completedIds.has(m.id)).length;
    const courseProgress = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;
    const gradientClass = SUBJECT_COLORS[course.subject] || 'from-primary-500 to-accent-500';

    const downloadCourseAssets = async () => {
        if (textModules.length === 0) return;
        const { jsPDF } = await import('jspdf');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const W = doc.internal.pageSize.getWidth();

        // Cover Page
        doc.setFillColor(15, 15, 30);
        doc.rect(0, 0, W, 297, 'F');
        doc.setFillColor(99, 102, 241);
        doc.roundedRect(20, 40, W - 40, 14, 3, 3, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(course.subject.toUpperCase(), W / 2, 49, { align: 'center' });
        doc.setFontSize(24);
        const titleLines = doc.splitTextToSize(course.title, W - 40);
        doc.text(titleLines, W / 2, 80, { align: 'center' });
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(150, 150, 180);
        if (course.description) {
            const descLines = doc.splitTextToSize(course.description, W - 50);
            doc.text(descLines, W / 2, 95, { align: 'center' });
        }
        doc.text(`Grade ${course.grade}  •  ${textModules.length} text module${textModules.length !== 1 ? 's' : ''}`, W / 2, 130, { align: 'center' });
        doc.text(`Generated by HexaAcademy  •  ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, W / 2, 140, { align: 'center' });

        // Content Pages
        textModules.forEach((mod, idx) => {
            doc.addPage();
            let y = 22;
            // Header stripe
            doc.setFillColor(25, 25, 50);
            doc.rect(0, 0, W, 16, 'F');
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(160, 160, 220);
            doc.text(`${course.title.toUpperCase()}  •  MODULE ${idx + 1} / ${textModules.length}`, 15, 10);
            // Module title
            doc.setFontSize(17);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(255, 255, 255);
            const modTitleLines = doc.splitTextToSize(mod.title, W - 30);
            doc.text(modTitleLines, 15, y);
            y += modTitleLines.length * 8 + 4;
            // Separator
            doc.setDrawColor(99, 102, 241);
            doc.setLineWidth(0.5);
            doc.line(15, y, W - 15, y);
            y += 8;
            // Body
            if (mod.content?.body) {
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(215, 215, 235);
                const bodyLines = doc.splitTextToSize(mod.content.body, W - 30);
                bodyLines.forEach(line => {
                    if (y > 275) { doc.text(`Page ${doc.internal.getNumberOfPages()}`, W / 2, 290, { align: 'center' }); doc.addPage(); y = 20; doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.setTextColor(215, 215, 235); }
                    doc.text(line, 15, y);
                    y += 5.5;
                });
                y += 4;
            }
            // Key Points
            if (mod.content?.keyPoints?.length) {
                if (y > 250) { doc.text(`Page ${doc.internal.getNumberOfPages()}`, W / 2, 290, { align: 'center' }); doc.addPage(); y = 20; }
                doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(99, 102, 241);
                doc.text('KEY POINTS', 15, y);
                y += 6;
                doc.setFont('helvetica', 'normal'); doc.setTextColor(215, 215, 235);
                mod.content.keyPoints.forEach(point => {
                    if (y > 275) { doc.text(`Page ${doc.internal.getNumberOfPages()}`, W / 2, 290, { align: 'center' }); doc.addPage(); y = 20; doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.setTextColor(215, 215, 235); }
                    const ptLines = doc.splitTextToSize(`▸  ${point}`, W - 36);
                    doc.text(ptLines, 20, y);
                    y += ptLines.length * 5.5 + 1;
                });
            }
            // Footer
            doc.setFontSize(8); doc.setTextColor(100, 100, 140);
            doc.text(`Page ${doc.internal.getNumberOfPages()}`, W / 2, 290, { align: 'center' });
        });

        doc.save(`${course.title.replace(/[^a-z0-9]/gi, '_')}_assets.pdf`);
    };


    const renderModuleContent = (mod) => {
        if (!mod || !mod.content) return <p className="text-dark-400">No content available.</p>;
        const isCompleted = completedIds.has(mod.id);
        const onComplete = (data) => handleComplete(mod.id, data);
        switch (mod.type) {
            case 'TEXT': return <TextModule content={mod.content} completed={isCompleted} onComplete={onComplete} completing={completing} />;
            case 'QUIZ': return <QuizModule content={mod.content} completed={isCompleted} onComplete={onComplete} completing={completing} />;
            case 'PUZZLE': return <PuzzleModule content={mod.content} completed={isCompleted} onComplete={onComplete} completing={completing} />;
            case 'SIMULATION': return <SimulationModule content={mod.content} completed={isCompleted} onComplete={onComplete} completing={completing} />;
            default: return <TextModule content={mod.content} completed={isCompleted} onComplete={onComplete} completing={completing} />;
        }
    };

    return (
        <SidebarLayout
            links={navLinks}
            breadcrumbs={[
                { label: 'Home', href: '/' },
                { label: 'Courses', href: '/courses' },
                { label: course.title },
            ]}
        >
            {/* XP Toast */}
            {toast && <XPToast toast={toast} onClose={() => setToast(null)} />}

            <div className="space-y-8">
                {/* Course Header */}
                <section className="animate-fade-in">
                    <div className="flex items-center gap-3 mb-3">
                        <div className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest bg-gradient-to-r ${gradientClass}`}>
                            {course.subject}
                        </div>
                        <span className="text-dark-500 text-xs">Grade {course.grade}</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black leading-tight mb-3">{course.title}</h1>
                    <p className="text-dark-400 text-lg max-w-3xl">{course.description}</p>
                </section>

                {/* Stats Row */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="glass-card !p-4 text-center">
                        <p className="text-2xl font-black text-primary-400">{modules.length}</p>
                        <p className="text-dark-400 text-xs mt-1">Modules</p>
                    </div>
                    <div className="glass-card !p-4 text-center">
                        <p className="text-2xl font-black text-emerald-400">{completedCount}/{modules.length}</p>
                        <p className="text-dark-400 text-xs mt-1">Completed</p>
                    </div>
                    <div className="glass-card !p-4 text-center">
                        <p className="text-2xl font-black text-accent-400">{courseProgress}%</p>
                        <p className="text-dark-400 text-xs mt-1">Progress</p>
                    </div>
                    <div className="glass-card !p-4 text-center">
                        <p className="text-2xl font-black text-warning">{totalXP}</p>
                        <p className="text-dark-400 text-xs mt-1">Total XP</p>
                    </div>
                </section>

                {/* Course Progress Bar */}
                {modules.length > 0 && (
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs text-dark-400">
                            <span>Course Progress</span>
                            <span>{courseProgress}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-dark-700 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-700"
                                style={{ width: `${courseProgress}%` }}
                            />
                        </div>
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Module List */}
                    <div className="lg:col-span-1 space-y-3">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-xl font-bold">Modules</h2>
                            {textModules.length > 0 && (
                                <button
                                    onClick={downloadCourseAssets}
                                    title="Download all text modules as PDF"
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary-500/10 text-primary-400 border border-primary-500/20 hover:bg-primary-500/20 transition-all"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Download PDF
                                </button>
                            )}
                        </div>
                        {modules.map((mod) => {
                            const isDone = completedIds.has(mod.id);
                            return (
                                <button
                                    key={mod.id}
                                    onClick={() => setActiveModule(mod)}
                                    className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-200 group ${activeModule?.id === mod.id
                                        ? 'border-primary-500/40 bg-primary-500/10 shadow-lg shadow-primary-500/5'
                                        : isDone
                                            ? 'border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40'
                                            : 'border-dark-700 hover:border-primary-500/30 bg-dark-800/30'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm shrink-0 border ${isDone ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : TYPE_COLORS[mod.type] || 'bg-dark-700 text-dark-400'}`}>
                                            {isDone ? '✅' : TYPE_ICONS[mod.type] || '📄'}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className={`font-semibold text-sm leading-tight truncate ${isDone ? 'text-emerald-300' : activeModule?.id === mod.id ? 'text-primary-300' : 'text-dark-200 group-hover:text-white'}`}>
                                                {mod.title}
                                            </p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] uppercase tracking-wider text-dark-500 font-bold">{mod.type}</span>
                                                <span className="text-dark-600">•</span>
                                                <span className={`text-[10px] font-bold ${isDone ? 'text-emerald-500' : 'text-warning'}`}>
                                                    {isDone ? '✓ Done' : `+${mod.xpReward} XP`}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Module Content Area */}
                    <div className="lg:col-span-2">
                        {activeModule ? (
                            <div className="glass-card animate-fade-in" key={activeModule.id}>
                                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border ${completedIds.has(activeModule.id) ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : TYPE_COLORS[activeModule.type]}`}>
                                        {completedIds.has(activeModule.id) ? '✅' : TYPE_ICONS[activeModule.type]}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{activeModule.title}</h3>
                                        <p className="text-dark-400 text-xs mt-0.5">
                                            {activeModule.type} Module • {completedIds.has(activeModule.id) ? '✓ Completed' : `+${activeModule.xpReward} XP`}
                                        </p>
                                    </div>
                                </div>
                                {renderModuleContent(activeModule)}
                            </div>
                        ) : (
                            <div className="glass-card text-center py-16">
                                <p className="text-5xl mb-4">👈</p>
                                <h3 className="text-xl font-bold mb-2">Select a Module</h3>
                                <p className="text-dark-400">Click on a module from the list to start learning.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </SidebarLayout>
    );
}
