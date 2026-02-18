import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Users,
    Home,
    Baby,
    Skull,
    Truck,
    FileText,
    Activity
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    Legend
} from 'recharts';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import dashboardService from '../../services/dashboardService';

const StatCard = ({ title, value, icon: Icon, color, subtext }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
            <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-md ${color}`}>
                    <Icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                    <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
                        <dd>
                            <div className="text-lg font-medium text-gray-900">{value}</div>
                        </dd>
                    </dl>
                </div>
            </div>
        </div>
        {subtext && (
            <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                    <span className="text-gray-500">{subtext}</span>
                </div>
            </div>
        )}
    </div>
);

const DashboardPage = () => {
    const { data: summary, isLoading, isError, error } = useQuery({
        queryKey: ['dashboard-summary'],
        queryFn: dashboardService.getSummary,
    });

    if (isLoading) return <div className="p-8 text-center text-gray-500">Memuat dashboard...</div>;
    if (isError) return <div className="p-8 text-center text-red-500">Error: {error.message}</div>;

    // Mock data for chart if backend doesn't provide activity history in a chart-friendly format yet
    const chartData = [
        { name: 'Jan', lahir: 4, mati: 2, pindah: 1 },
        { name: 'Feb', lahir: 3, mati: 1, pindah: 3 },
        { name: 'Mar', lahir: 2, mati: 3, pindah: 2 },
        { name: 'Apr', lahir: 5, mati: 0, pindah: 1 },
        { name: 'Mei', lahir: 6, mati: 1, pindah: 0 },
        { name: 'Jun', lahir: 4, mati: 2, pindah: 4 },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500">
                    Ringkasan data kependudukan Desa Sukamakmur
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Penduduk"
                    value={summary.total_citizens}
                    icon={Users}
                    color="bg-blue-500"
                    subtext="Warga aktif terdaftar"
                />
                <StatCard
                    title="Kepala Keluarga"
                    value={summary.total_families}
                    icon={Home}
                    color="bg-indigo-500"
                    subtext="Kartu Keluarga"
                />
                <StatCard
                    title="Kelahiran (Bulan Ini)"
                    value={summary.births_this_month || 0}
                    icon={Baby}
                    color="bg-green-500"
                />
                <StatCard
                    title="Surat Pending"
                    value={summary.pending_letters || 0}
                    icon={FileText}
                    color="bg-yellow-500"
                    subtext="Perlu persetujuan"
                />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Kematian (Bulan Ini)"
                    value={summary.deaths_this_month || 0}
                    icon={Skull}
                    color="bg-red-500"
                />
                <StatCard
                    title="Pindah Masuk"
                    value={summary.moved_in_this_month || 0}
                    icon={Truck}
                    color="bg-teal-500"
                />
                <StatCard
                    title="Pindah Keluar"
                    value={summary.moved_out_this_month || 0}
                    icon={Truck}
                    color="bg-orange-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart */}
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Tren Kependudukan (6 Bulan Terakhir)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={chartData}
                                margin={{
                                    top: 5,
                                    right: 30,
                                    left: 20,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="lahir" name="Kelahiran" fill="#10B981" />
                                <Bar dataKey="mati" name="Kematian" fill="#EF4444" />
                                <Bar dataKey="pindah" name="Mutasi" fill="#F59E0B" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Aktivitas Terbaru</h3>
                    <div className="flow-root">
                        <ul className="-mb-8">
                            {summary.recent_activities?.map((activity, activityIdx) => (
                                <li key={activity.id}>
                                    <div className="relative pb-8">
                                        {activityIdx !== summary.recent_activities.length - 1 ? (
                                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                        ) : null}
                                        <div className="relative flex space-x-3">
                                            <div>
                                                <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${activity.action === 'CREATE' ? 'bg-green-500' :
                                                        activity.action === 'UPDATE' ? 'bg-blue-500' :
                                                            activity.action === 'DELETE' ? 'bg-red-500' : 'bg-gray-500'
                                                    }`}>
                                                    <Activity className="h-5 w-5 text-white" aria-hidden="true" />
                                                </span>
                                            </div>
                                            <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                <div>
                                                    <p className="text-sm text-gray-500">
                                                        <span className="font-medium text-gray-900">{activity.username}</span> {activity.description}
                                                    </p>
                                                </div>
                                                <div className="text-right text-sm whitespace-nowrap text-gray-500">
                                                    {format(new Date(activity.created_at), 'dd MMM HH:mm', { locale: idLocale })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            )) || <p className="text-gray-500 text-sm">Belum ada aktivitas.</p>}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
