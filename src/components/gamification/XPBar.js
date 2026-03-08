'use client';

/**
 * XP Progress Bar — shows current XP, level, and progress to next level.
 */

const LEVEL_THRESHOLDS = [
    { level: 1, xp: 0 }, { level: 2, xp: 50 }, { level: 3, xp: 150 },
    { level: 4, xp: 300 }, { level: 5, xp: 500 }, { level: 6, xp: 800 },
    { level: 7, xp: 1200 }, { level: 8, xp: 1800 }, { level: 9, xp: 2500 },
    { level: 10, xp: 3500 },
];

export default function XPBar({ xp = 0, level = 1, title = 'Newcomer' }) {
    const currentThreshold = LEVEL_THRESHOLDS.find((t) => t.level === level) || LEVEL_THRESHOLDS[0];
    const nextThreshold = LEVEL_THRESHOLDS.find((t) => t.level === level + 1);

    const xpInLevel = xp - currentThreshold.xp;
    const xpNeeded = nextThreshold ? nextThreshold.xp - currentThreshold.xp : 1;
    const progress = nextThreshold ? Math.min((xpInLevel / xpNeeded) * 100, 100) : 100;

    return (
        <div className="glass-card">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-xl font-bold shadow-lg shadow-primary-500/30">
                        {level}
                    </div>
                    <div>
                        <p className="font-semibold text-lg">{title}</p>
                        <p className="text-dark-400 text-sm">Level {level}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="badge-xp">{xp} XP</p>
                </div>
            </div>

            <div className="w-full bg-dark-700 rounded-full h-3 overflow-hidden">
                <div
                    className="bg-gradient-to-r from-primary-500 to-accent-500 h-full rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>
            <p className="text-dark-400 text-xs mt-1 text-right">
                {nextThreshold ? `${xpInLevel} / ${xpNeeded} XP to Level ${level + 1}` : 'Max Level!'}
            </p>
        </div>
    );
}
