import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus,
    Search,
    Check,
    X,
    ChevronLeft,
    ChevronRight,
    Truck
} from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { toast } from 'react-hot-toast';

import migrationService from '../../services/migrationService';

const MigrationListPage = () => {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const queryClient = useQueryClient();

    // Fetch migrations
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['migrations', page, search],
        queryFn: () => migrationService.getMigrations({ page, limit: 10, search }),
        keepPreviousData: true,
    });

    const migrations = data?.data || [];
    const pagination = data?.pagination || {};

    const approveMutation = useMutation({
        mutationFn: migrationService.approveMigration,
        onSuccess: () => {
            queryClient.invalidateQueries(['migrations']);
            toast.success('Mutasi berhasil disetujui');
        },
        onError: (err) => toast.error(`Gagal menyetujui: ${err.message}`)
    });

    const rejectMutation = useMutation({
        mutationFn: ({ id, reason }) => migrationService.rejectMigration(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries(['migrations']);
            toast.success('Mutasi berhasil ditolak');
        },
        onError: (err) => toast.error(`Gagal menolak: ${err.message}`)
    });

    const handleApprove = (id) => {
        if (window.confirm('Apakah Anda yakin ingin menyetujui mutasi ini? Penduduk akan otomatis dimutasi.')) {
            approveMutation.mutate(id);
        }
    };

    const handleReject = (id) => {
        const reason = window.prompt('Masukkan alasan penolakan:');
        if (reason) {
            rejectMutation.mutate({ id, reason });
        }
    };

    if (isError) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-lg">
                Error loading migration records: {error.message}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Data Mutasi Penduduk</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Pengajuan perpindahan penduduk (Masuk/Keluar)
                    </p>
                </div>
                <Link
                    to="/migrations/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <Plus className="-ml-1 mr-2 h-5 w-5" />
                    Ajukan Mutasi
                </Link>
            </div>

            {/* Table */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                {isLoading ? (
                    <div className="p-12 text-center text-gray-500">Memuat data...</div>
                ) : migrations.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Tidak ada data mutasi ditemukan.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Penduduk
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Jenis & Tanggal
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Asal / Tujuan
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {migrations.map((m) => (
                                    <tr key={m.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {m.citizen_name || '-'}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                NIK: {m.citizen_nik}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${m.migration_type === 'Masuk' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                                                }`}>
                                                {m.migration_type}
                                            </span>
                                            <div className="mt-1 text-xs text-gray-500">
                                                {format(new Date(m.migration_date), 'dd MMM yyyy', { locale: idLocale })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900">
                                                {m.migration_type === 'Masuk' ? `Asal: ${m.origin_address}` : `Tujuan: ${m.destination_address}`}
                                            </div>
                                            <div className="text-xs text-gray-500 truncate max-w-xs">
                                                Alasan: {m.reason}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${m.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                                                    m.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {m.status === 'pending' ? 'Menunggu' : m.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            {m.status === 'pending' && (
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleApprove(m.id)}
                                                        className="text-green-600 hover:text-green-900 bg-green-50 p-1 rounded hover:bg-green-100"
                                                        title="Setujui"
                                                    >
                                                        <Check className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(m.id)}
                                                        className="text-red-600 hover:text-red-900 bg-red-50 p-1 rounded hover:bg-red-100"
                                                        title="Tolak"
                                                    >
                                                        <X className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {migrations.length > 0 && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm text-gray-700">
                                Menampilkan <span className="font-medium">{(page - 1) * 10 + 1}</span> sampai <span className="font-medium">{Math.min(page * 10, pagination.total)}</span> dari <span className="font-medium">{pagination.total}</span> data
                            </p>
                        </div>
                        <div>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                >
                                    <span className="sr-only">Previous</span>
                                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                </button>
                                <button
                                    onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                                    disabled={page === pagination.totalPages}
                                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                >
                                    <span className="sr-only">Next</span>
                                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </nav>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MigrationListPage;
