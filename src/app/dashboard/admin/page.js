'use client';

/**
 * Admin Dashboard — User management and global analytics.
 * Uses SidebarLayout for structured navigation.
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SidebarLayout from '@/components/ui/SidebarLayout';
import StatsCard from '@/components/ui/StatsCard';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { PerformanceBarChart, ProgressPieChart, TrendLineChart } from '@/components/charts/Charts';
import { apiGetAdminStats, apiDeleteUser } from '@/services/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ADMIN_LINKS = [
    { href: '/dashboard/admin', label: 'Dashboard', icon: '📊' },
    { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
    { href: '/profile', label: 'Settings', icon: '⚙️' },
];

export default function AdminDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // User deletion state
    const [deletingUser, setDeletingUser] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    // Filter & Sort State
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await apiGetAdminStats();
            setData(res.data);
        } catch (err) {
            console.error('Failed to fetch admin stats:', err);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'ADMIN')) {
            router.push('/');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') return;
        fetchData();
    }, [user]);

    const handleDeleteUser = async () => {
        if (!deletingUser) return;
        try {
            setDeleteLoading(true);
            await apiDeleteUser(deletingUser.id);
            setNotification({ type: 'success', message: `User ${deletingUser.name} removed successfully.` });
            setDeletingUser(null);
            // Refresh data
            fetchData();
        } catch (err) {
            console.error('Failed to delete user:', err);
            setNotification({ type: 'error', message: err.message || 'Failed to remove user.' });
        } finally {
            setDeleteLoading(false);
            // Auto hide notification
            setTimeout(() => setNotification(null), 3000);
        }
    };

    const handleExport = (type) => {
        try {
            const dataToExport = sortedUsers;
            if (!dataToExport || dataToExport.length === 0) {
                setNotification({ type: 'error', message: "No data available to export." });
                return;
            }

            console.log(`[AdminExport] Starting ${type} export for ${dataToExport.length} users.`);

            const exportData = dataToExport.map(u => ({
                Name: u.name || 'N/A',
                Email: u.email || 'N/A',
                Role: u.role || 'STUDENT',
                XP: u.xp || 0,
                Level: u.level || 1,
                Joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'
            }));

            if (type === 'csv') {
                const worksheet = XLSX.utils.json_to_sheet(exportData);
                const csv = XLSX.utils.sheet_to_csv(worksheet);
                // Add BOM for Excel compatibility (UTF-8)
                const blob = new Blob(["\uFEFF", csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", `hexa_users_${new Date().toISOString().split('T')[0]}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            } else if (type === 'excel') {
                const worksheet = XLSX.utils.json_to_sheet(exportData);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
                XLSX.writeFile(workbook, `hexa_users_${new Date().toISOString().split('T')[0]}.xlsx`);
            } else if (type === 'pdf') {
                const doc = new jsPDF();
                doc.text("HexaAcademy — User Management Report", 14, 15);
                autoTable(doc, {
                    startY: 20,
                    head: [['Name', 'Email', 'Role', 'XP', 'Level', 'Joined']],
                    body: exportData.map(u => [u.Name, u.Email, u.Role, u.XP, u.Level, u.Joined]),
                    theme: 'grid',
                    headStyles: { fillColor: [99, 102, 241] },
                    styles: { fontSize: 8 }
                });
                doc.save(`hexa_users_${new Date().toISOString().split('T')[0]}.pdf`);
            }

            setNotification({ type: 'success', message: `Successfully exported ${type.toUpperCase()} file.` });
        } catch (err) {
            console.error('[AdminExport] Export failed:', err);
            setNotification({ type: 'error', message: `Export failed: ${err.message}` });
        }
    };

    if (loading && !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark-900">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-dark-900 p-6 text-center">
                <div className="text-4xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold mb-2">Error Loading Dashboard</h2>
                <p className="text-dark-400 mb-6 max-w-md">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="btn-primary"
                >
                    Retry
                </button>
            </div>
        );
    }

    const { stats, userDistribution, subjectPerformance, users, insights } = data || {};

    // ── Filtering & Sorting Logic ────────────────────────────
    const filteredUsers = (users || []).filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const sortedUsers = [...filteredUsers].sort((a, b) => {
        if (!sortConfig.key) return 0;
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'joined') {
            aValue = new Date(a.createdAt).getTime();
            bValue = new Date(b.createdAt).getTime();
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return '↕️';
        return sortConfig.direction === 'asc' ? '🔼' : '🔽';
    };

    const sidebarStats = [
        { label: 'Users', value: stats?.users?.toString() || '0', color: 'text-primary-400' },
        { label: 'Courses', value: stats?.courses?.toString() || '0', color: 'text-accent-400' },
        { label: 'Classrooms', value: stats?.classrooms?.toString() || '0', color: 'text-success' },
    ];

    return (
        <SidebarLayout
            links={ADMIN_LINKS}
            breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Admin Panel' }]}
            stats={sidebarStats}
        >
            <div className="space-y-10 relative">
                {/* Global Notification */}
                {notification && (
                    <div className={`fixed top-6 right-6 z-50 animate-slide-in px-6 py-3 rounded-xl font-bold shadow-2xl ${notification.type === 'success' ? 'bg-success text-white' : 'bg-danger text-white'
                        }`}>
                        {notification.type === 'success' ? '✅' : '❌'} {notification.message}
                    </div>
                )}

                {/* Welcome Header */}
                <section className="animate-fade-in">
                    <h1 className="text-gradient text-4xl font-black mb-2">
                        Master Control Panel
                    </h1>
                    <p className="text-dark-400 font-medium font-mono text-xs uppercase tracking-widest">
                        System Status: <span className="text-success">Vibrant</span> • Real-time Monitoring Active
                    </p>
                </section>

                {/* Platform Insights — Trends & High-Level Metrics */}
                <section className="space-y-6">
                    <div className="flex items-end justify-between border-b border-dark-700 pb-2">
                        <h2 className="text-2xl font-black">📈 Platform Insights</h2>
                        <span className="text-xs text-dark-500 font-medium">Last 14 Days</span>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {/* Registration Trends */}
                        <TrendLineChart
                            data={insights?.registrationTrends}
                            title="🆕 New Registrations"
                            dataKey="count"
                            color="#6366f1"
                        />

                        {/* Activity Trends */}
                        <TrendLineChart
                            data={insights?.activityTrends}
                            title="🔥 Learning Activity"
                            dataKey="count"
                            color="#10b981"
                        />

                        {/* Top Classrooms List */}
                        <div className="glass-card flex flex-col h-full">
                            <h3 className="text-lg font-semibold mb-6">🏆 Top Classrooms</h3>
                            <div className="space-y-4 flex-1">
                                {insights?.topClassrooms?.map((c, i) => (
                                    <div key={c.id} className="flex items-center justify-between p-3 bg-dark-800/50 rounded-xl border border-dark-700/50 hover:bg-dark-800 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold text-dark-500 w-4">{i + 1}.</span>
                                            <div>
                                                <p className="text-sm font-bold truncate max-w-[120px]">{c.name}</p>
                                                <p className="text-[10px] text-dark-400">by {c.teacher}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-black text-primary-400">{c.members}</p>
                                            <p className="text-[9px] text-dark-500 uppercase">Members</p>
                                        </div>
                                    </div>
                                ))}
                                {(!insights?.topClassrooms || insights.topClassrooms.length === 0) && (
                                    <p className="text-center text-dark-500 text-sm italic py-10">No classroom data available.</p>
                                )}
                            </div>
                            <button className="text-xs text-primary-400 font-bold mt-6 hover:underline">View All Classrooms →</button>
                        </div>
                    </div>
                </section>

                {/* Stats Row */}
                <section className="grid gap-6 md:grid-cols-4">
                    <StatsCard icon="👥" value={stats?.users?.toLocaleString() || '0'} label="Total Users" color="primary" />
                    <StatsCard icon="📚" value={stats?.courses?.toLocaleString() || '0'} label="Active Courses" color="accent" />
                    <StatsCard icon="🏫" value={stats?.classrooms?.toLocaleString() || '0'} label="Classrooms" color="success" />
                    <StatsCard icon="📝" value={stats?.quizzesTaken?.toLocaleString() || '0'} label="Quizzes Taken" color="warning" />
                </section>

                {/* Charts */}
                <section className="grid gap-6 md:grid-cols-2">
                    <ProgressPieChart data={userDistribution} title="👥 User Distribution" />
                    <PerformanceBarChart data={subjectPerformance} title="📊 Subject Performance" />
                </section>

                {/* User Management Table */}
                <section className="glass-card">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                        <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold">👤 User Management</h3>
                            <span className="badge bg-dark-700 text-dark-300 text-xs">
                                {sortedUsers.length} Found
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {/* Search */}
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400">🔍</span>
                                <input
                                    type="text"
                                    placeholder="Search name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-dark-800 border border-dark-700 rounded-xl px-10 py-2 text-sm focus:outline-none focus:border-primary-500 w-full md:w-64 transition-all"
                                />
                            </div>

                            {/* Role Filter */}
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="bg-dark-800 border border-dark-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary-500 transition-all cursor-pointer"
                            >
                                <option value="ALL">All Roles</option>
                                <option value="STUDENT">Students</option>
                                <option value="TEACHER">Teachers</option>
                                <option value="ADMIN">Admins</option>
                            </select>

                            {/* Export Dropdown */}
                            <div className="relative group">
                                <button className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-2">
                                    📥 Export <span className="text-[10px]">▼</span>
                                </button>
                                <div className="absolute top-full right-0 mt-2 w-32 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                                    <button onClick={() => handleExport('csv')} className="w-full px-4 py-2 text-left text-xs hover:bg-dark-700 transition-colors">CSV (.csv)</button>
                                    <button onClick={() => handleExport('excel')} className="w-full px-4 py-2 text-left text-xs hover:bg-dark-700 transition-colors">Excel (.xlsx)</button>
                                    <button onClick={() => handleExport('pdf')} className="w-full px-4 py-2 text-left text-xs hover:bg-dark-700 transition-colors">PDF (.pdf)</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-dark-700 text-dark-400 text-xs uppercase tracking-wider">
                                    <th className="pb-4 font-bold cursor-pointer hover:text-primary-400 transition-colors" onClick={() => requestSort('name')}>
                                        Name {getSortIcon('name')}
                                    </th>
                                    <th className="pb-4 font-bold cursor-pointer hover:text-primary-400 transition-colors" onClick={() => requestSort('email')}>
                                        Email {getSortIcon('email')}
                                    </th>
                                    <th className="pb-4 font-bold cursor-pointer hover:text-primary-400 transition-colors" onClick={() => requestSort('role')}>
                                        Role {getSortIcon('role')}
                                    </th>
                                    <th className="pb-4 font-bold cursor-pointer hover:text-primary-400 transition-colors" onClick={() => requestSort('xp')}>
                                        XP / Level {getSortIcon('xp')}
                                    </th>
                                    <th className="pb-4 font-bold cursor-pointer hover:text-primary-400 transition-colors" onClick={() => requestSort('joined')}>
                                        Joined {getSortIcon('joined')}
                                    </th>
                                    <th className="pb-4 font-bold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {sortedUsers.map((u) => (
                                    <tr key={u.id} className="border-b border-dark-800 hover:bg-dark-800/50 transition-colors">
                                        <td className="py-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${u.role === 'ADMIN'
                                                    ? 'bg-gradient-to-br from-warning to-orange-600'
                                                    : u.role === 'TEACHER'
                                                        ? 'bg-gradient-to-br from-accent-400 to-accent-600'
                                                        : 'bg-gradient-to-br from-primary-400 to-primary-600'
                                                    }`}>
                                                    {u.name.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{u.name}</span>
                                                    {u.id === user.id && <span className="text-[10px] text-primary-400">(You)</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 text-dark-400">{u.email}</td>
                                        <td className="py-3 uppercase">
                                            <span className={`badge text-[10px] ${u.role === 'ADMIN'
                                                ? 'bg-warning/20 text-warning'
                                                : u.role === 'TEACHER'
                                                    ? 'bg-accent-500/20 text-accent-400'
                                                    : 'bg-primary-500/20 text-primary-400'
                                                }`}>
                                                {u.role.toLowerCase()}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            <div className="flex flex-col">
                                                <span className="font-mono text-xs">{u.xp.toLocaleString()} XP</span>
                                                <span className="text-[10px] text-dark-400">Level {u.level}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 text-dark-400 text-xs">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 text-right">
                                            <button className="text-primary-400 hover:text-primary-300 text-xs font-medium mr-4">Edit</button>
                                            {u.id !== user.id && (
                                                <button
                                                    onClick={() => setDeletingUser(u)}
                                                    className="text-danger hover:text-red-400 text-xs font-medium"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {sortedUsers.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="py-20 text-center">
                                            <p className="text-3xl mb-3">🔍</p>
                                            <p className="text-dark-400">No users match your current filters.</p>
                                            <button
                                                onClick={() => { setSearchTerm(''); setRoleFilter('ALL'); }}
                                                className="text-primary-400 text-sm mt-2 hover:underline"
                                            >
                                                Clear all filters
                                            </button>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Delete Confirmation Modal */}
                {deletingUser && (
                    <ConfirmModal
                        title="Remove User"
                        message={(
                            <div className="space-y-4">
                                <p>Are you sure you want to permanently remove <span className="text-white font-bold">{deletingUser.name}</span> from the platform?</p>
                                <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-xs font-medium">
                                    ⚠️ This action is irreversible. All their course progress, classrooms, and account data will be wiped immediately.
                                </div>
                            </div>
                        )}
                        onConfirm={handleDeleteUser}
                        onCancel={() => setDeletingUser(null)}
                        confirmLabel={deleteLoading ? "Removing..." : "Permanently Remove"}
                        type="danger"
                    />
                )}

                {/* Quick Actions */}
                <section className="grid gap-6 md:grid-cols-3">
                    <div className="glass-card text-center space-y-3 hover:border-primary-500/30 transition-all cursor-pointer group">
                        <div className="text-4xl group-hover:scale-110 transition-transform">📊</div>
                        <h4 className="font-bold">Export Reports</h4>
                        <p className="text-dark-400 text-sm">Download CSV analytics</p>
                    </div>
                    <div className="glass-card text-center space-y-3 hover:border-accent-500/30 transition-all cursor-pointer group">
                        <div className="text-4xl group-hover:scale-110 transition-transform">🔧</div>
                        <h4 className="font-bold">System Settings</h4>
                        <p className="text-dark-400 text-sm">Configure platform options</p>
                    </div>
                    <div className="glass-card text-center space-y-3 hover:border-success/30 transition-all cursor-pointer group">
                        <div className="text-4xl group-hover:scale-110 transition-transform">📧</div>
                        <h4 className="font-bold">Send Announcements</h4>
                        <p className="text-dark-400 text-sm">Broadcast to all users</p>
                    </div>
                </section>
            </div>
        </SidebarLayout>
    );
}
