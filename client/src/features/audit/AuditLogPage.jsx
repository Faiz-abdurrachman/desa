import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Search,
    ChevronLeft,
    ChevronRight,
    Activity,
    Clock,
    User,
    Monitor
} from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import auditService from '../../services/auditService';
import { AUDIT_ACTIONS } from '../../constants/enums';

const AuditLogPage = () => {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('');

    // Fetch logs
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['audit-logs', page, search, actionFilter],
        queryFn: () => auditService.getLogs({ page, limit: 20, search, action: actionFilter }),
        keepPreviousData: true,
    });

    const logs = data?.data || [];
    const pagination = data?.pagination || {};

    const getActionColor = (action) => {
        switch (action) {
            case 'CREATE': return 'bg-green-100 text-green-800';
            case 'UPDATE': return 'bg-blue-100 text-blue-800';
            case 'DELETE': return 'bg-red-100 text-red-800';
            case 'LOGIN': return 'bg-purple-100 text-purple-800';
            case 'LOGIN_FAILURE': return 'bg-orange-100 text-orange-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (isError) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-lg">
                Error loading audit logs: {error.message}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Rekam jejak aktivitas sistem
                </p>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow border border-gray-200 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm"
                        placeholder="Cari berdasarkan User, IP, atau Resource..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
                <div className="w-full md:w-48">
                    <select
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                        value={actionFilter}
                        onChange={(e) => {
                            setActionFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Semua Aksi</option>
                        {AUDIT_ACTIONS?.map(a => <option key={a} value={a}>{a}</option>) ||
                            ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGIN_FAILURE'].map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                </div>
            </div>

            {/* Logs List */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                {isLoading ? (
                    <div className="p-12 text-center text-gray-500">Memuat log...</div>
                ) : logs.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Tidak ada audit log ditemukan.</div>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {logs.map((log) => (
                            <li key={log.id} className="hover:bg-gray-50 p-4 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getActionColor(log.action)}`}>
                                            {log.action}
                                        </span>
                                        <p className="text-sm font-medium text-blue-600 truncate">
                                            {log.resource} <span className="text-gray-500">#{log.resource_id}</span>
                                        </p>
                                    </div>
                                    <div className="ml-2 flex-shrink-0 flex">
                                        <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                            {log.status_code || 200}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-2 sm:flex sm:justify-between">
                                    <div className="sm:flex">
                                        <p className="flex items-center text-sm text-gray-500 mr-6">
                                            <User className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                            {log.username || 'System'}
                                        </p>
                                        <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                                            <Monitor className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                            {log.ip_address}
                                        </p>
                                    </div>
                                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                                        <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                        <time dateTime={log.created_at}>
                                            {format(new Date(log.created_at), 'dd MMM yyyy HH:mm:ss', { locale: idLocale })}
                                        </time>
                                    </div>
                                </div>
                                {/* Optional details */}
                                {log.details && (
                                    <div className="mt-2 text-xs text-gray-500 font-mono bg-gray-50 p-2 rounded overflow-x-auto">
                                        {/* Truncate details for list view */}
                                        {JSON.stringify(log.details).substring(0, 150)}
                                        {JSON.stringify(log.details).length > 150 && '...'}
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Pagination */}
            {logs.length > 0 && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm text-gray-700">
                                Menampilkan <span className="font-medium">{(page - 1) * 20 + 1}</span> sampai <span className="font-medium">{Math.min(page * 20, pagination.total)}</span> dari <span className="font-medium">{pagination.total}</span> data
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

export default AuditLogPage;
