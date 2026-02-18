import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus,
    Search,
    FileText,
    Download,
    Printer,
    Ban,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { toast } from 'react-hot-toast';

import letterService from '../../services/letterService';
import { LETTER_TEMPLATE_CODES } from '../../constants/enums';

const LetterListPage = () => {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const queryClient = useQueryClient();

    // Fetch letters
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['letters', page, search],
        queryFn: () => letterService.getLetters({ page, limit: 10, search }),
        keepPreviousData: true,
    });

    const letters = data?.data || [];
    const pagination = data?.pagination || {};

    const revokeMutation = useMutation({
        mutationFn: ({ id, reason }) => letterService.revokeLetter(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries(['letters']);
            toast.success('Surat berhasil dicabut (void)');
        },
        onError: (err) => toast.error(`Gagal mencabut surat: ${err.message}`)
    });

    const handleRevoke = (id) => {
        const reason = window.prompt('Masukkan alasan pencabutan surat:');
        if (reason) {
            if (window.confirm('Surat yang dicabut tidak dapat dikembalikan statusnya. Lanjutkan?')) {
                revokeMutation.mutate({ id, reason });
            }
        }
    };

    const getTemplateName = (code) => {
        // Basic mapping, could be improved with a proper object map
        const names = {
            'SKD': 'Surat Keterangan Domisili',
            'SKU': 'Surat Keterangan Usaha',
            'SKTM': 'Surat Keterangan Tidak Mampu',
            'SKL': 'Surat Keterangan Kelahiran',
            'SKKM': 'Surat Keterangan Kematian',
            'SP': 'Surat Pengantar',
            'SKBM': 'Surat Keterangan Belum Menikah',
            'SKP': 'Surat Keterangan Pindah'
        };
        return names[code] || code;
    };

    if (isError) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-lg">
                Error loading letters: {error.message}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Layanan Surat</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Pembuatan dan pengelolaan surat keterangan desa
                    </p>
                </div>
                <Link
                    to="/letters/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <Plus className="-ml-1 mr-2 h-5 w-5" />
                    Buat Surat Baru
                </Link>
            </div>

            {/* Table */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                {isLoading ? (
                    <div className="p-12 text-center text-gray-500">Memuat data...</div>
                ) : letters.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Belum ada riwayat pembuatan surat.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nomor & Jenis Surat
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Pemohon
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tanggal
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
                                {letters.map((letter) => (
                                    <tr key={letter.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <FileText className="h-8 w-8 text-blue-500 mr-3" />
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {letter.letter_number}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {getTemplateName(letter.template_id?.code || letter.template_code)}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {letter.citizen_name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {format(new Date(letter.issued_at || letter.created_at), 'dd MMM yyyy', { locale: idLocale })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${letter.status === 'issued' ? 'bg-green-100 text-green-800' :
                                                    letter.status === 'revoked' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {letter.status === 'issued' ? 'Terbit' : letter.status === 'revoked' ? 'Dicabut' : 'Draft'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex space-x-3">
                                                {letter.status === 'issued' && (
                                                    <a
                                                        href={letterService.getPdfUrl(letter.id)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:text-blue-900 flex items-center"
                                                        title="Download PDF"
                                                    >
                                                        <Download className="h-5 w-5" />
                                                    </a>
                                                )}
                                                {letter.status === 'issued' && (
                                                    <button
                                                        onClick={() => handleRevoke(letter.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                        title="Cabut Surat"
                                                    >
                                                        <Ban className="h-5 w-5" />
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
            {letters.length > 0 && (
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

export default LetterListPage;
