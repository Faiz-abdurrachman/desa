import { useEffect, useState } from 'react'
import {
    Users, Baby, HeartPulse, ExternalLink, FileText
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../../lib/api'

export default function DashboardPage() {
    const [summary, setSummary] = useState(null)
    const [trends, setTrends] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summaryRes, trendsRes] = await Promise.all([
                    api.get('/dashboard/summary'),
                    api.get('/dashboard/trends?months=6')
                ])
                setSummary(summaryRes.data.data)
                setTrends(trendsRes.data.data)
            } catch (error) {
                console.error('Failed to fetch dashboard data', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) return <div className="p-8 text-center text-gray-500">Memuat data dashboard...</div>

    const stats = [
        {
            title: 'Total Penduduk',
            value: summary?.population?.byStatus?.find(s => s.status === 'active')?.count || 0,
            icon: Users,
            color: 'bg-blue-500'
        },
        {
            title: 'Kepala Keluarga',
            value: summary?.familyCards?.total_kk || 0,
            icon: FileText,
            color: 'bg-green-500'
        },
        {
            title: 'Kelahiran (Bulan Ini)',
            value: trends[trends.length - 1]?.births || 0,
            icon: Baby,
            color: 'bg-purple-500'
        },
        {
            title: 'Kematian (Bulan Ini)',
            value: trends[trends.length - 1]?.deaths || 0,
            icon: HeartPulse,
            color: 'bg-red-500'
        },
    ]

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Dashboard Desa</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.title} className="card flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${stat.color} text-white`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{stat.title}</p>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Population Trends Chart */}
                <div className="card h-80">
                    <h3 className="text-lg font-semibold mb-4">Tren Kependudukan (6 Bulan Terakhir)</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={trends}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip />
                            <Bar dataKey="births" name="Kelahiran" fill="#8884d8" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="deaths" name="Kematian" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="migration_in" name="Pindah Masuk" fill="#ffc658" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="migration_out" name="Pindah Keluar" fill="#ff8042" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Demographics Summary */}
                <div className="card">
                    <h3 className="text-lg font-semibold mb-4">Ringkasan Demografi</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Laki-laki</span>
                                <span className="font-medium">{summary?.population?.byGender?.find(g => g.gender === 'L')?.count || 0}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-blue-500 h-2 rounded-full"
                                    style={{ width: '50%' }} // Simplification for MVP
                                ></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Perempuan</span>
                                <span className="font-medium">{summary?.population?.byGender?.find(g => g.gender === 'P')?.count || 0}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-pink-500 h-2 rounded-full"
                                    style={{ width: '50%' }} // Simplification for MVP
                                ></div>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-gray-100">
                            <p className="text-sm text-gray-500 mb-2">Kelompok Usia Dominan:</p>
                            <div className="flex flex-wrap gap-2">
                                {summary?.population?.byAgeGroup?.slice(0, 3).map((group) => (
                                    <span key={group.age_group} className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                                        {group.age_group} th: {group.count}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
