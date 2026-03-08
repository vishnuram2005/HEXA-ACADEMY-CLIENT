'use client';

/**
 * Interactive Quiz Page — Quiz experience within the persistent SidebarLayout.
 * - Sidebar nav stays visible throughout the quiz (active questions & results).
 * - Fetches real questions from the DB; falls back to mock data if unavailable.
 * - On completion, submits answers to the backend for XP + gamification.
 * - Supports ?from=<path> query param to navigate back to the originating page (e.g. classroom).
 */

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SidebarLayout from '@/components/ui/SidebarLayout';
import { MOCK_QUIZ_QUESTIONS } from '@/services/mockData';
import { apiGetQuizModule, apiSubmitQuiz } from '@/services/api';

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

const SECONDS_PER_QUESTION = 30;

function QuizPageInner() {
    const { moduleId } = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const fromPath = searchParams.get('from') || '/courses';
    const { user, loading } = useAuth();

    const [questions, setQuestions] = useState([]);
    const [moduleTitle, setModuleTitle] = useState('Quiz');
    const [quizLoading, setQuizLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [isRevealed, setIsRevealed] = useState(false);
    const [score, setScore] = useState(0);
    const [totalXP, setTotalXP] = useState(0);
    const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
    const [isFinished, setIsFinished] = useState(false);
    const [answers, setAnswers] = useState([]);
    const [submitResult, setSubmitResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [showExitModal, setShowExitModal] = useState(false);

    // Fetch quiz questions from DB on mount
    useEffect(() => {
        if (!user) return;
        const fetchQuiz = async () => {
            try {
                const res = await apiGetQuizModule(moduleId);
                const mod = res.data?.module;
                if (mod?.content?.questions?.length) {
                    setQuestions(mod.content.questions);
                    setModuleTitle(mod.title || 'Quiz');
                } else {
                    console.warn('Quiz module has no questions, using mock data');
                    setQuestions(MOCK_QUIZ_QUESTIONS);
                    setModuleTitle('Practice Quiz');
                }
            } catch (err) {
                console.warn('Could not fetch quiz from API, using mock data:', err.message);
                setQuestions(MOCK_QUIZ_QUESTIONS);
                setModuleTitle('Practice Quiz');
            } finally {
                setQuizLoading(false);
            }
        };
        fetchQuiz();
    }, [moduleId, user]);

    const currentQuestion = questions[currentIndex];
    const progress = questions.length
        ? ((currentIndex + (isRevealed ? 1 : 0)) / questions.length) * 100
        : 0;

    // Timer
    useEffect(() => {
        if (quizLoading || isRevealed || isFinished || !currentQuestion) return;
        if (timeLeft <= 0) {
            handleReveal(-1);
            return;
        }
        const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
        return () => clearTimeout(id);
    }, [timeLeft, isRevealed, isFinished, quizLoading, currentQuestion]);

    const handleReveal = useCallback((index) => {
        if (isRevealed || !currentQuestion) return;
        setSelectedAnswer(index);
        setIsRevealed(true);

        const correctIndex = currentQuestion.correctIndex ?? currentQuestion.correctAnswerIndex;
        const isCorrect = index === correctIndex;
        if (isCorrect) {
            setScore(s => s + 1);
            setTotalXP(xp => xp + (currentQuestion.xpReward || 25));
        }
        setAnswers(prev => [...prev, {
            questionIndex: currentIndex,
            answer: index,
            correct: isCorrect,
        }]);
    }, [isRevealed, currentQuestion, currentIndex]);

    const handleNext = () => {
        if (currentIndex + 1 >= questions.length) {
            setIsFinished(true);
        } else {
            setCurrentIndex(i => i + 1);
            setSelectedAnswer(null);
            setIsRevealed(false);
            setTimeLeft(SECONDS_PER_QUESTION);
        }
    };

    // Submit to backend when quiz is finished
    useEffect(() => {
        if (!isFinished || submitting || submitResult) return;
        const submitToBackend = async () => {
            setSubmitting(true);
            try {
                const res = await apiSubmitQuiz(moduleId, answers);
                setSubmitResult(res.data);
                if (res.data?.xpEarned) {
                    setTotalXP(res.data.xpEarned);
                }
            } catch (err) {
                console.warn('Could not submit quiz to backend:', err.message);
            } finally {
                setSubmitting(false);
            }
        };
        submitToBackend();
    }, [isFinished]);

    const handleRetry = () => {
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setIsRevealed(false);
        setScore(0);
        setTotalXP(0);
        setTimeLeft(SECONDS_PER_QUESTION);
        setIsFinished(false);
        setAnswers([]);
        setSubmitResult(null);
    };

    useEffect(() => {
        if (!loading && !user) router.push('/');
    }, [user, loading, router]);

    // ── Loading states ──────────────────────────────────────────
    if (loading || !user || quizLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark-950">
                <div className="text-center space-y-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-dark-400 text-sm">{quizLoading ? 'Loading quiz...' : ''}</p>
                </div>
            </div>
        );
    }

    if (!currentQuestion && !isFinished) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark-950">
                <div className="glass-card text-center p-8">
                    <p className="text-4xl mb-4">📭</p>
                    <h2 className="text-xl font-bold mb-2">No questions found</h2>
                    <p className="text-dark-400 mb-6">This quiz module has no questions yet.</p>
                    <button onClick={() => router.push(fromPath)} className="btn-primary">Go Back</button>
                </div>
            </div>
        );
    }

    const navLinks = user?.role === 'TEACHER' ? TEACHER_LINKS : STUDENT_LINKS;

    // ── Results Screen ──────────────────────────────────────────
    if (isFinished) {
        const percentage = Math.round((score / questions.length) * 100);
        const isPerfect = score === questions.length;
        const serverXp = submitResult?.xpEarned ?? totalXP;
        const leveledUp = submitResult?.leveledUp;
        const newLevel = submitResult?.newLevel;
        const newAchievements = submitResult?.newAchievements || [];

        return (
            <SidebarLayout links={navLinks} breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Quiz Results' }]}>
                <div className="max-w-2xl mx-auto">
                    <div className="glass-card text-center space-y-8 animate-fade-in">
                        {/* Trophy */}
                        <div className="animate-level-up">
                            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-5xl shadow-2xl shadow-primary-500/30">
                                {isPerfect ? '👑' : percentage >= 60 ? '🏆' : '📚'}
                            </div>
                        </div>

                        <div>
                            <h1 className="text-4xl font-black mb-2">
                                {isPerfect ? 'Perfect Score!' : percentage >= 60 ? 'Great Job!' : 'Keep Practicing!'}
                            </h1>
                            <p className="text-dark-400 text-lg">{moduleTitle} Complete</p>
                        </div>

                        {/* Level Up Banner */}
                        {leveledUp && (
                            <div className="animate-bounce-in bg-gradient-to-r from-primary-500/20 to-accent-500/20 border border-primary-500/40 rounded-2xl p-4">
                                <p className="text-2xl font-black text-gradient">🎉 Level Up! → Level {newLevel}</p>
                            </div>
                        )}

                        {/* Score Ring */}
                        <div className="relative w-40 h-40 mx-auto">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                <circle cx="60" cy="60" r="50" fill="none" stroke="rgb(30,41,59)" strokeWidth="8" />
                                <circle
                                    cx="60" cy="60" r="50" fill="none"
                                    stroke="url(#scoreGradient)" strokeWidth="8"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(percentage / 100) * 314} 314`}
                                    className="transition-all duration-1000 ease-out"
                                />
                                <defs>
                                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#6366f1" />
                                        <stop offset="100%" stopColor="#d946ef" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-black">{percentage}%</span>
                                <span className="text-dark-400 text-sm">{score}/{questions.length}</span>
                            </div>
                        </div>

                        {/* XP Earned */}
                        <div className="animate-bounce-in" style={{ animationDelay: '0.3s' }}>
                            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                                <span className="text-3xl">⚡</span>
                                <div className="text-left">
                                    <p className="text-amber-400 font-black text-2xl">+{serverXp} XP</p>
                                    <p className="text-amber-400/60 text-xs font-medium">
                                        {submitting ? 'Saving to profile...' : submitResult ? 'Saved to your profile!' : 'Experience earned'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* New Achievements */}
                        {newAchievements.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-sm font-semibold text-dark-400">🏅 New Achievements Unlocked!</p>
                                {newAchievements.map((a, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                                        <span className="text-2xl">{a.icon}</span>
                                        <div className="text-left">
                                            <p className="font-bold text-sm">{a.name}</p>
                                            <p className="text-dark-400 text-xs">{a.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Answer Breakdown */}
                        <div className="flex justify-center gap-2 flex-wrap">
                            {answers.map((a, i) => (
                                <div
                                    key={i}
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border ${a.correct
                                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                                        : a.answer === -1
                                            ? 'bg-dark-700 border-dark-600 text-dark-400'
                                            : 'bg-red-500/20 border-red-500/40 text-red-400'
                                        }`}
                                    title={a.correct ? 'Correct' : a.answer === -1 ? 'Timed out' : 'Wrong'}
                                >
                                    {a.correct ? '✓' : a.answer === -1 ? '–' : '✗'}
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 justify-center pt-4">
                            <button onClick={handleRetry} className="btn-secondary">
                                🔄 Retry Quiz
                            </button>
                            <button onClick={() => router.push(fromPath)} className="btn-primary">
                                ← Back
                            </button>
                        </div>
                    </div>
                </div>
            </SidebarLayout>
        );
    }

    // ── Active Quiz Screen ──────────────────────────────────────
    const correctIndex = currentQuestion.correctIndex ?? currentQuestion.correctAnswerIndex;

    return (
        <SidebarLayout links={navLinks} breadcrumbs={[{ label: 'Home', href: '/' }, { label: moduleTitle }]}>
            {/* Exit Confirmation Modal */}
            {showExitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowExitModal(false)} />
                    <div className="relative bg-dark-800 border border-dark-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-fade-in">
                        <h3 className="text-lg font-bold text-white">Exit Quiz?</h3>
                        <p className="text-dark-300 text-sm">Your progress will be lost. Are you sure you want to leave?</p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowExitModal(false)}
                                className="px-4 py-2 rounded-xl text-sm font-semibold bg-dark-700 text-dark-200 hover:bg-dark-600 transition-colors"
                            >
                                Keep Going
                            </button>
                            <button
                                onClick={() => router.push(fromPath)}
                                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-500 text-white hover:bg-red-400 transition-colors"
                            >
                                Exit Quiz
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Quiz inner header: title bar + progress */}
            <div className="sticky top-0 z-30 -mx-6 -mt-6 mb-6 bg-dark-900/90 backdrop-blur-xl border-b border-white/5">
                <div className="px-6 py-3 flex items-center justify-between">
                    <button
                        onClick={() => setShowExitModal(true)}
                        className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors text-sm font-medium"
                    >
                        ← Exit
                    </button>
                    <p className="text-sm font-semibold text-white truncate max-w-xs">{moduleTitle}</p>
                    <div className="badge-xp text-xs">⚡ {totalXP} XP</div>
                </div>
                {/* Full-width progress bar */}
                <div className="w-full bg-dark-800 h-1">
                    <div
                        className="bg-gradient-to-r from-primary-500 to-accent-500 h-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="max-w-3xl mx-auto w-full space-y-6">
                {/* Question counter + timer */}
                <div className="flex items-center justify-between text-sm font-medium">
                    <span className="text-dark-400">
                        Question <span className="text-white font-bold">{currentIndex + 1}</span> of {questions.length}
                    </span>
                    <div className={`flex items-center gap-2 font-mono font-bold text-lg ${timeLeft <= 10 ? 'timer-urgent' : 'text-dark-300'}`}>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {timeLeft}s
                    </div>
                </div>

                {/* Score tracker */}
                <div className="text-dark-500 text-sm">
                    {score} correct so far
                </div>

                {/* Question Card */}
                <div className="glass-card animate-slide-up" key={currentIndex}>
                    <div className="flex items-start gap-4 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center text-primary-400 font-bold shrink-0">
                            {currentIndex + 1}
                        </div>
                        <h2 className="text-2xl font-bold leading-relaxed">{currentQuestion.question}</h2>
                    </div>

                    {/* Options */}
                    <div className="grid gap-3">
                        {currentQuestion.options.map((option, i) => {
                            let optionClass = 'bg-dark-800/50 border-dark-600 hover:border-primary-500/50 hover:bg-primary-500/5 cursor-pointer';

                            if (isRevealed) {
                                if (i === correctIndex) {
                                    optionClass = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300';
                                } else if (i === selectedAnswer && i !== correctIndex) {
                                    optionClass = 'bg-red-500/15 border-red-500/50 text-red-300';
                                } else {
                                    optionClass = 'bg-dark-800/30 border-dark-700 text-dark-500 opacity-50';
                                }
                            }

                            return (
                                <button
                                    key={i}
                                    onClick={() => !isRevealed && handleReveal(i)}
                                    disabled={isRevealed}
                                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${optionClass}`}
                                >
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${isRevealed && i === correctIndex
                                        ? 'bg-emerald-500 text-white'
                                        : isRevealed && i === selectedAnswer
                                            ? 'bg-red-500 text-white'
                                            : 'bg-dark-700 text-dark-300'
                                        }`}>
                                        {isRevealed && i === correctIndex ? '✓' :
                                            isRevealed && i === selectedAnswer ? '✗' :
                                                String.fromCharCode(65 + i)}
                                    </div>
                                    <span className="font-medium">{option}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Explanation + Next */}
                    {isRevealed && (
                        <div className="mt-6 space-y-4 animate-slide-up">
                            <div className={`p-4 rounded-xl border ${selectedAnswer === correctIndex
                                ? 'bg-emerald-500/10 border-emerald-500/30'
                                : 'bg-amber-500/10 border-amber-500/30'
                                }`}>
                                <p className="text-sm font-semibold mb-1">
                                    {selectedAnswer === correctIndex ? '🎉 Correct!' : selectedAnswer === -1 ? "⏱️ Time's up!" : '💡 Not quite!'}
                                    {selectedAnswer === correctIndex && (
                                        <span className="text-amber-400 ml-2">+{currentQuestion.xpReward || 25} XP</span>
                                    )}
                                </p>
                                <p className="text-dark-300 text-sm leading-relaxed">{currentQuestion.explanation}</p>
                            </div>

                            <button onClick={handleNext} className="btn-primary w-full">
                                {currentIndex + 1 >= questions.length ? '🏁 See Results' : 'Next Question →'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </SidebarLayout>
    );
}

export default function QuizPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-dark-950">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <QuizPageInner />
        </Suspense>
    );
}
