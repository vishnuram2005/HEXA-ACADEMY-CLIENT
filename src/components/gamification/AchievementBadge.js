'use client';

/**
 * Achievement Badge Component — shows unlocked achievements with glow effect.
 */

export default function AchievementBadge({ achievement, unlocked = false }) {
    return (
        <div
            className={`relative p-4 rounded-2xl text-center transition-all duration-300 ${unlocked
                ? 'glass-card animate-pulse-glow cursor-pointer hover:scale-105'
                : 'bg-dark-800/30 border border-dark-700 opacity-60 grayscale'
                }`}
        >
            <div className="text-4xl mb-2">{achievement.icon || '🏅'}</div>
            <p className={`font-semibold text-sm ${unlocked ? 'text-white' : 'text-dark-500'}`}>
                {achievement.name}
            </p>
            <p className="text-xs text-dark-400 mt-1">{achievement.description}</p>
            {unlocked ? (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-success rounded-full flex items-center justify-center text-xs">
                    ✓
                </div>
            ) : (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-dark-600 rounded-full flex items-center justify-center text-[10px]">
                    🔒
                </div>
            )}
        </div>
    );
}
