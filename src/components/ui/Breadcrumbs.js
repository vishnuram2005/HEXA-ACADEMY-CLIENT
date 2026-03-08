'use client';

/**
 * Breadcrumbs Component — provides navigation context trail.
 * Usage: <Breadcrumbs crumbs={[{ label: 'Home', href: '/' }, { label: 'Courses' }]} />
 */

import Link from 'next/link';

export default function Breadcrumbs({ crumbs = [] }) {
    return (
        <nav aria-label="Breadcrumb" className="breadcrumb-trail animate-fade-in mb-6">
            <ol className="flex items-center gap-2 text-sm">
                {crumbs.map((crumb, i) => {
                    const isLast = i === crumbs.length - 1;
                    return (
                        <li key={i} className="flex items-center gap-2">
                            {i > 0 && (
                                <svg className="w-3.5 h-3.5 text-dark-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            )}
                            {isLast || !crumb.href ? (
                                <span className="font-semibold text-white">{crumb.label}</span>
                            ) : (
                                <Link
                                    href={crumb.href}
                                    className="text-dark-400 hover:text-primary-400 transition-colors font-medium"
                                >
                                    {crumb.label}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
