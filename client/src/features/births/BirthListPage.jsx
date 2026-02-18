import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    Plus,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    Baby
} from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import birthService from '../../services/birthService';

const BirthListPage = () => {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');

    // Fetch births
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['births', page, search],
        queryFn: () => birthService.getBirths({ page, limit: 10, search }),
        keepPreviousData: true,
    });

    const births = data?.data || [];
    const pagination = data?.pagination || {};

    if (isError) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-lg">
                Error loading birth records: {error.message}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Data Kelahiran</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Pencatatan peristiwa kelahiran penduduk
                    </p>
                </div>
                <Link
                    to="/births/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <Plus className="-ml-1 mr-2 h-5 w-5" />
                    Registrasi Kelahiran
                </Link>
            </div>

            {/* Table */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                {isLoading ? (
                    <div className="p-12 text-center text-gray-500">Memuat data...</div>
                ) : births.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Tidak ada data kelahiran ditemukan.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nama Anak
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tanggal Lahir
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Orang Tua
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tempat Lahir
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Penolong
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {births.map((birth) => (
                                    <tr key={birth.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-blue-600">
                                                {birth.child_name || '-'}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Anak ke-{birth.birth_order}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {format(new Date(birth.birth_date), 'dd MMM yyyy', { locale: idLocale })}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Pukul {birth.birth_time || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900">
                                                Ibu: {birth.mother_name}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Ayah: {birth.father_name || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {birth.birth_place_detail}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {birth.birth_attendant}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {births.length > 0 && (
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

export default BirthListPage;
