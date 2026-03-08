'use client';

/**
 * Stats Card Component.
 * Shows an icon, value, and label.
 */

export default function StatsCard({ icon, value, label, trend, color = 'primary' }) {
    const colorClasses = {
        primary: 'text-primary-400 bg-primary-500/10 border-primary-500/20',
        accent: 'text-accent-400 bg-accent-500/10 border-accent-500/20',
        success: 'text-success bg-success/10 border-success/20',
        warning: 'text-warning bg-warning/10 border-warning/20',
        danger: 'text-danger bg-danger/10 border-danger/20',
    };

    const selectedColor = colorClasses[color] || colorClasses.primary;

    return (
        <div className="glass-card flex items-center gap-4 transition-transform hover:scale-[1.02]">
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-2xl ${selectedColor}`}>
                {icon}
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <h4 className="text-2xl font-black">{value}</h4>
                    {trend && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${trend > 0 ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                            {trend > 0 ? '+' : ''}{trend}%
                        </span>
                    )}
                </div>
                <p className="text-dark-400 text-xs font-medium uppercase tracking-wider">{label}</p>
            </div>
        </div>
    );
}
