'use client';

/**
 * Leaderboard Component — shows top students ranked by XP.
 */

export default function Leaderboard({ students = [] }) {
    const medals = ['🥇', '🥈', '🥉'];

    return (
        <div className="glass-card">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                🏆 Leaderboard
            </h3>
            <div className="space-y-3">
                {students.map((student, index) => (
                    <div
                        key={student.id}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 hover:bg-white/5 ${index < 3 ? 'bg-white/5' : ''
                            }`}
                    >
                        <span className="text-2xl w-8 text-center">
                            {index < 3 ? medals[index] : <span className="text-dark-400 text-sm font-mono">{index + 1}</span>}
                        </span>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-sm font-bold">
                            {student.avatarUrl ? (
                                <img src={student.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                                student.name?.charAt(0).toUpperCase()
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{student.name}</p>
                            <p className="text-dark-400 text-xs">{student.title} • Level {student.level}</p>
                        </div>
                        <span className="badge-xp">{student.xp} XP</span>
                    </div>
                ))}
                {students.length === 0 && (
                    <p className="text-dark-400 text-center py-4">No students yet</p>
                )}
            </div>
        </div>
    );
}
