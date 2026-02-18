import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Eye,
    Edit,
    Trash2,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import citizenService from '../../services/citizenService';
import { useAuthStore } from '../../stores/authStore';
import CitizenSearchFilters from './CitizenSearchFilters';

const CitizenListPage = () => {
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState({});
    const queryClient = useQueryClient();
    const { user } = useAuthStore();

    // Fetch citizens
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['citizens', page, filters],
        queryFn: () => citizenService.getCitizens({ page, limit: 10, ...filters }),
        keepPreviousData: true,
    });

    const citizens = data?.data || [];
    const pagination = data?.pagination || {};

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: citizenService.deleteCitizen,
        onSuccess: () => {
            queryClient.invalidateQueries(['citizens']);
            alert('Penduduk berhasil dihapus');
        },
        onError: (err) => {
            alert(`Gagal menghapus: ${err.message}`);
        }
    });

    const handleDelete = (id) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus data penduduk ini?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setPage(1);
    };

    const canEdit = user?.permissions?.includes('citizen:update') || user?.role === 'admin';
    const canDelete = user?.permissions?.includes('citizen:delete') || user?.role === 'admin';

    if (isError) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-lg">
                Error loading citizens: {error.message}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Data Penduduk</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manajemen data kependudukan desa
                    </p>
                </div>
                {canEdit && (
                    <Link
                        to="/citizens/new"
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        <Plus className="-ml-1 mr-2 h-5 w-5" />
                        Tambah Penduduk
                    </Link>
                )}
            </div>

            {/* Filters */}
            <CitizenSearchFilters
                initialFilters={filters}
                onFilterChange={handleFilterChange}
            />

            {/* Table */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                {isLoading ? (
                    <div className="p-12 text-center text-gray-500">Memuat data...</div>
                ) : citizens.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Tidak ada data penduduk ditemukan.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        NIK / Nama
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Info Pribadi
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Alamat
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="relative px-6 py-3">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {citizens.map((citizen) => (
                                    <tr key={citizen.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{citizen.full_name}</div>
                                            <div className="text-sm text-gray-500">{citizen.nik}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {citizen.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {format(new Date(citizen.birth_date), 'dd MMM yyyy', { locale: idLocale })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 max-w-xs truncate">
                                                {citizen.address}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                RT {citizen.rt} / RW {citizen.rw}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${citizen.status === 'active' ? 'bg-green-100 text-green-800' :
                                                    citizen.status === 'deceased' ? 'bg-red-100 text-red-800' :
                                                        'bg-gray-100 text-gray-800'
                                                }`}>
                                                {citizen.status === 'active' ? 'Aktif' :
                                                    citizen.status === 'deceased' ? 'Meninggal' :
                                                        citizen.status === 'migrated_out' ? 'Pindah' : 'Non-aktif'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end space-x-2">
                                                <Link
                                                    to={`/citizens/${citizen.id}`}
                                                    className="text-blue-600 hover:text-blue-900"
                                                    title="Lihat Detail"
                                                >
                                                    <Eye className="h-5 w-5" />
                                                </Link>
                                                {canEdit && (
                                                    <Link
                                                        to={`/citizens/${citizen.id}/edit`}
                                                        className="text-yellow-600 hover:text-yellow-900"
                                                        title="Edit"
                                                    >
                                                        <Edit className="h-5 w-5" />
                                                    </Link>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        onClick={() => handleDelete(citizen.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {citizens.length > 0 && (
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
                                {[...Array(pagination.totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => setPage(i + 1)}
                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${page === i + 1
                                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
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

export default CitizenListPage;
