'use client';

/**
 * Teacher Dashboard — Classroom overview and student analytics.
 * Analytics section supports multiple chart types via a dropdown selector.
 * Create Classroom has been moved to the Classrooms hub page.
 */

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import SidebarLayout from '@/components/ui/SidebarLayout';
import StatsCard from '@/components/ui/StatsCard';
import {
    BarChart, Bar,
    LineChart, Line,
    PieChart, Pie, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { apiGetTeacherDashboard } from '@/services/api';

const TEACHER_LINKS = [
    { href: '/dashboard/teacher', label: 'Dashboard', icon: '📊' },
    { href: '/classroom', label: 'Classrooms', icon: '🏫' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

const CHART_TYPES = [
    { value: 'bar', label: '📊 Bar Chart', desc: 'Compare classroom scores side by side' },
    { value: 'line', label: '📈 Line Chart', desc: 'Track score trends over classrooms' },
    { value: 'pie', label: '🥧 Pie Chart', desc: 'Distribution of classroom scores' },
    { value: 'radar', label: '🕸️ Radar Chart', desc: 'Relative performance across classrooms' },
];

const CHART_COLORS = ['#6366f1', '#d946ef', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6'];

const TOOLTIP_STYLE = {
    contentStyle: {
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '12px',
        color: '#f1f5f9',
    },
};

function AnalyticsChart({ data, chartType }) {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="text-5xl mb-4">📊</div>
                <h3 className="text-lg font-bold mb-2">No performance data yet</h3>
                <p className="text-dark-400 text-sm">Charts appear once students complete quizzes in your classrooms.</p>
            </div>
        );
    }

    switch (chartType) {
        case 'line':
            return (
                <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#94a3b8" domain={[0, 100]} />
                        <Tooltip {...TOOLTIP_STYLE} />
                        <Line
                            type="monotone"
                            dataKey="score"
                            stroke="#6366f1"
                            strokeWidth={3}
                            dot={{ fill: '#6366f1', strokeWidth: 2, r: 5 }}
                            activeDot={{ r: 7 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            );
        case 'pie':
            return (
                <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={4}
                            dataKey="score"
                            nameKey="name"
                        >
                            {data.map((_, i) => (
                                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip {...TOOLTIP_STYLE} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            );
        case 'radar':
            return (
                <ResponsiveContainer width="100%" height={280}>
                    <RadarChart data={data}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis stroke="#475569" domain={[0, 100]} />
                        <Radar name="Avg Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} />
                        <Tooltip {...TOOLTIP_STYLE} />
                    </RadarChart>
                </ResponsiveContainer>
            );
        default: // bar
            return (
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#94a3b8" domain={[0, 100]} />
                        <Tooltip {...TOOLTIP_STYLE} />
                        <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                            {data.map((_, i) => (
                                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            );
    }
}

export default function TeacherDashboard() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [dashboardData, setDashboardData] = useState(null);
    const [dataLoading, setDataLoading] = useState(true);
    const [chartType, setChartType] = useState('bar');
    const [chartDropdownOpen, setChartDropdownOpen] = useState(false);

    useEffect(() => {
        if (!loading && (!user || user.role !== 'TEACHER')) {
            router.push('/');
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (!user || user.role !== 'TEACHER') return;
        const fetchData = async () => {
            try {
                const dashRes = await apiGetTeacherDashboard();
                setDashboardData(dashRes.data);
            } catch (err) {
                console.error('Failed to fetch teacher dashboard:', err);
            } finally {
                setDataLoading(false);
            }
        };
        fetchData();
    }, [user]);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const stats = dashboardData?.stats || { totalClassrooms: 0, totalStudents: 0 };
    const classrooms = dashboardData?.classrooms || [];
    const performance = dashboardData?.performance || [];

    const sidebarStats = [
        { label: 'Classrooms', value: String(stats.totalClassrooms), color: 'text-primary-400' },
        { label: 'Students', value: String(stats.totalStudents), color: 'text-success' },
    ];

    const selectedChart = CHART_TYPES.find(c => c.value === chartType) || CHART_TYPES[0];

    return (
        <SidebarLayout
            links={TEACHER_LINKS}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Teacher Dashboard' }]}
            stats={sidebarStats}
        >
            <div className="space-y-10">
                {/* Header */}
                <section className="animate-fade-in">
                    <h1 className="text-4xl font-black mb-2">Teacher Dashboard</h1>
                    <p className="text-dark-400 font-medium">Manage your classrooms and track student progress.</p>
                </section>

                {dataLoading ? (
                    <div className="flex justify-center py-16">
                        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <>
                        {/* Quick Stats — 2 cards only */}
                        <section className="grid gap-6 sm:grid-cols-2 max-w-xl">
                            <StatsCard icon="🏫" value={String(stats.totalClassrooms)} label="Active Classrooms" color="primary" />
                            <StatsCard icon="👥" value={String(stats.totalStudents)} label="Total Students" color="success" />
                        </section>

                        {/* Analytics — full width with chart dropdown */}
                        <section className="glass-card space-y-4">
                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <div>
                                    <h3 className="text-xl font-bold">📈 Analytics</h3>
                                    <p className="text-dark-400 text-sm mt-0.5">{selectedChart.desc}</p>
                                </div>

                                {/* Chart type dropdown */}
                                <div className="relative">
                                    <button
                                        id="chart-type-btn"
                                        onClick={() => setChartDropdownOpen(o => !o)}
                                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-dark-800 border border-dark-600 text-sm font-semibold hover:border-primary-500/50 transition-colors"
                                    >
                                        <span>{selectedChart.label}</span>
                                        <svg className={`w-4 h-4 transition-transform ${chartDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {chartDropdownOpen && (
                                        <div className="absolute right-0 top-full mt-2 z-20 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl min-w-[220px] overflow-hidden">
                                            {CHART_TYPES.map(ct => (
                                                <button
                                                    key={ct.value}
                                                    onClick={() => { setChartType(ct.value); setChartDropdownOpen(false); }}
                                                    className={`w-full text-left px-4 py-3 text-sm hover:bg-dark-700 transition-colors flex items-center gap-2 ${chartType === ct.value ? 'text-primary-400 bg-primary-500/10' : 'text-dark-200'}`}
                                                >
                                                    {ct.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <AnalyticsChart data={performance} chartType={chartType} />
                        </section>

                        {/* Active Classrooms Table */}
                        <section className="glass-card">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold">Active Classrooms</h3>
                                <button
                                    onClick={() => router.push('/classroom')}
                                    className="btn-primary !py-2 !px-4 text-sm"
                                >
                                    + Create New
                                </button>
                            </div>
                            {classrooms.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-4xl mb-3">🏫</p>
                                    <h4 className="font-bold text-lg mb-1">No classrooms yet</h4>
                                    <p className="text-dark-400 text-sm mb-4">Head to Classrooms to create your first one!</p>
                                    <button onClick={() => router.push('/classroom')} className="btn-primary !py-2 !px-6 text-sm">
                                        Go to Classrooms
                                    </button>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-dark-800 text-dark-400 text-xs font-bold uppercase tracking-widest">
                                                <th className="pb-4 px-2">Name</th>
                                                <th className="pb-4 px-2">Course</th>
                                                <th className="pb-4 px-2 text-center">Students</th>
                                                <th className="pb-4 px-2 text-center">Avg Score</th>
                                                <th className="pb-4 px-2 text-center">Code</th>
                                                <th className="pb-4 px-2 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-medium">
                                            {classrooms.map((cls) => (
                                                <tr key={cls.id} className="border-b border-dark-800/50 hover:bg-white/5 transition-colors">
                                                    <td className="py-4 px-2">{cls.name}</td>
                                                    <td className="py-4 px-2 text-dark-400">{cls.course?.title || cls.customCourse || '—'}</td>
                                                    <td className="py-4 px-2 text-center">{cls.studentCount}</td>
                                                    <td className="py-4 px-2 text-center">
                                                        {cls.avgScore > 0 ? (
                                                            <span className={`font-mono ${cls.avgScore >= 80 ? 'text-green-400' : cls.avgScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                                                                {cls.avgScore}%
                                                            </span>
                                                        ) : (
                                                            <span className="text-dark-500">—</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-2 text-center font-mono text-primary-400">{cls.code}</td>
                                                    <td className="py-4 px-2 text-right">
                                                        <button
                                                            onClick={() => router.push(`/classroom/${cls.id}`)}
                                                            className="text-primary-400 hover:text-primary-300 transition-colors"
                                                        >
                                                            Enter →
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </SidebarLayout>
    );
}
