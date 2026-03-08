'use client';

/**
 * Password Strength Validator Component.
 * Visual indicator with regex-based strength checking.
 */

export default function PasswordStrength({ password }) {
    const checks = [
        { label: '8+ characters', test: (p) => p.length >= 8 },
        { label: 'Uppercase letter', test: (p) => /[A-Z]/.test(p) },
        { label: 'Lowercase letter', test: (p) => /[a-z]/.test(p) },
        { label: 'Number', test: (p) => /[0-9]/.test(p) },
        { label: 'Special character', test: (p) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p) },
    ];

    const passed = checks.filter((c) => c.test(password)).length;
    const strength = passed === 0 ? 0 : passed <= 2 ? 1 : passed <= 4 ? 2 : 3;
    const strengthLabels = ['', 'Weak', 'Medium', 'Strong'];
    const strengthColors = ['', 'bg-danger', 'bg-warning', 'bg-success'];

    if (!password) return null;

    return (
        <div className="mt-2 space-y-2">
            {/* Strength bar */}
            <div className="flex gap-1">
                {[1, 2, 3].map((level) => (
                    <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${strength >= level ? strengthColors[strength] : 'bg-dark-700'
                            }`}
                    />
                ))}
            </div>
            <p className={`text-xs ${strength === 1 ? 'text-danger' : strength === 2 ? 'text-warning' : 'text-success'}`}>
                {strengthLabels[strength]}
            </p>

            {/* Check list */}
            <div className="grid grid-cols-2 gap-1">
                {checks.map((check, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs">
                        <span className={check.test(password) ? 'text-success' : 'text-dark-500'}>
                            {check.test(password) ? '✓' : '○'}
                        </span>
                        <span className={check.test(password) ? 'text-dark-300' : 'text-dark-500'}>
                            {check.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
