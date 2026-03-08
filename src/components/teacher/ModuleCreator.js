'use client';

/**
 * ModuleCreator — Teacher tool to build and edit custom quizzes.
 * - Create mode: blank form, emits structured payload for apiAddModule
 * - Edit mode: populated with existing quiz data, emits payload for apiUpdateModule
 *
 * Data format emitted matches quizService.calculateScore expectations:
 *   content.correctAnswers = [0, 2, 1, ...]   (top-level array of correct option indices)
 *   content.questions[n].correctIndex          (per-question, for the quiz UI to highlight)
 */

import { useState } from 'react';

export default function ModuleCreator({ courseId, initialData = null, onSave, onCancel }) {
    const isEditing = Boolean(initialData);

    // Parse initial questions from existing module content if editing
    const parseInitialQuestions = () => {
        if (!initialData?.content?.questions) {
            return [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }];
        }
        return initialData.content.questions.map((q, i) => ({
            question: q.question || '',
            options: q.options || ['', '', '', ''],
            // In edit mode, correctAnswer comes from correctAnswers array at top level
            correctAnswer: initialData.content.correctAnswers?.[i] ?? q.correctIndex ?? q.correctAnswer ?? 0,
        }));
    };

    const [title, setTitle] = useState(initialData?.title || '');
    const [xpReward, setXpReward] = useState(initialData?.xpReward || 100);
    const [questions, setQuestions] = useState(parseInitialQuestions);
    const [saving, setSaving] = useState(false);

    const addQuestion = () => {
        setQuestions([...questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
    };

    const removeQuestion = (index) => {
        if (questions.length === 1) return; // keep at least one
        setQuestions(questions.filter((_, i) => i !== index));
    };

    const updateQuestion = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index] = { ...newQuestions[index], [field]: value };
        setQuestions(newQuestions);
    };

    const updateOption = (qIndex, oIndex, value) => {
        const newQuestions = [...questions];
        newQuestions[qIndex] = {
            ...newQuestions[qIndex],
            options: newQuestions[qIndex].options.map((o, i) => (i === oIndex ? value : o)),
        };
        setQuestions(newQuestions);
    };

    const handleSave = async () => {
        if (!title.trim()) {
            alert('Please enter a quiz title');
            return;
        }
        if (questions.some(q => !q.question.trim() || q.options.some(o => !o.trim()))) {
            alert('Please fill in all questions and options');
            return;
        }

        // Build the correct data format:
        // - correctAnswers: flat array of correct option indices (used by quizService.calculateScore)
        // - questions: each with correctIndex for the quiz UI display
        const correctAnswers = questions.map(q => q.correctAnswer);
        const formattedQuestions = questions.map((q, i) => ({
            question: q.question,
            options: q.options,
            correctIndex: q.correctAnswer,    // used by quiz/[moduleId]/page.js
            explanation: q.explanation || `The correct answer is: ${q.options[q.correctAnswer]}`,
            xpReward: Math.round(parseInt(xpReward) / questions.length),
        }));

        const payload = {
            title,
            type: 'QUIZ',
            xpReward: parseInt(xpReward),
            content: {
                questions: formattedQuestions,
                correctAnswers,             // top-level array for quizService scoring
            },
        };

        setSaving(true);
        try {
            await onSave(payload);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="glass-card max-w-2xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                    {isEditing ? '✏️ Edit Quiz' : '🧩 Create Custom Quiz'}
                </h2>
                <button onClick={onCancel} className="text-dark-400 hover:text-white text-2xl leading-none">&times;</button>
            </div>

            <div className="space-y-4 mb-8">
                <div>
                    <label className="block text-sm font-medium text-dark-300 mb-1">Quiz Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Python Basics Review"
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-300 mb-1">XP Reward</label>
                    <input
                        type="number"
                        min="10"
                        max="1000"
                        step="10"
                        value={xpReward}
                        onChange={(e) => setXpReward(e.target.value)}
                        className="input-field"
                    />
                </div>
            </div>

            <div className="space-y-6">
                {questions.map((q, qIndex) => (
                    <div key={qIndex} className="p-5 rounded-xl bg-dark-800/50 border border-dark-700 relative group">
                        {/* Remove button */}
                        {questions.length > 1 && (
                            <button
                                onClick={() => removeQuestion(qIndex)}
                                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-400"
                                title="Remove question"
                            >
                                ✕
                            </button>
                        )}

                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-7 h-7 rounded-lg bg-primary-500/20 text-primary-400 text-sm font-bold flex items-center justify-center shrink-0">
                                {qIndex + 1}
                            </span>
                            <input
                                type="text"
                                value={q.question}
                                onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                                placeholder="Enter your question..."
                                className="input-field flex-1"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {q.options.map((opt, oIndex) => (
                                <label
                                    key={oIndex}
                                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${q.correctAnswer === oIndex
                                        ? 'border-emerald-500/40 bg-emerald-500/10'
                                        : 'border-dark-600 hover:border-dark-500'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`correct-${qIndex}`}
                                        checked={q.correctAnswer === oIndex}
                                        onChange={() => updateQuestion(qIndex, 'correctAnswer', oIndex)}
                                        className="w-4 h-4 accent-primary-500 shrink-0"
                                    />
                                    <span className="w-5 h-5 rounded text-xs font-bold flex items-center justify-center text-dark-400 shrink-0">
                                        {String.fromCharCode(65 + oIndex)}
                                    </span>
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                                        placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                        className="bg-transparent border-none outline-none text-sm flex-1 min-w-0"
                                    />
                                </label>
                            ))}
                        </div>
                        <p className="text-xs text-dark-500 mt-2">
                            ✅ Select the radio button next to the correct answer
                        </p>
                    </div>
                ))}
            </div>

            <button
                onClick={addQuestion}
                className="w-full mt-6 py-3 rounded-xl border-2 border-dashed border-dark-600 text-dark-400 hover:border-primary-500 hover:text-primary-400 transition-all text-sm font-medium"
            >
                + Add Question
            </button>

            <div className="flex justify-end gap-3 mt-10 pt-6 border-t border-dark-700">
                <button onClick={onCancel} className="btn-secondary" disabled={saving}>Cancel</button>
                <button onClick={handleSave} className="btn-primary" disabled={saving}>
                    {saving ? (
                        <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Saving...
                        </span>
                    ) : isEditing ? '✓ Update Quiz' : '🚀 Create Quiz'}
                </button>
            </div>
        </div>
    );
}
