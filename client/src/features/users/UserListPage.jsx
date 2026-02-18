import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus,
    Search,
    Edit,
    Trash2,
    Shield,
    User,
    MoreVertical
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import userService from '../../services/userService';
import { ROLE } from '../../constants/enums';

const UserListPage = () => {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const queryClient = useQueryClient();

    // Fetch users
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['users', page, search],
        queryFn: () => userService.getUsers({ page, limit: 10, search }),
        keepPreviousData: true,
    });

    const users = data?.data || [];
    const pagination = data?.pagination || {};

    const deleteMutation = useMutation({
        mutationFn: userService.deleteUser,
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            toast.success('Pengguna berhasil dihapus');
        },
        onError: (err) => toast.error(`Gagal menghapus pengguna: ${err.message}`)
    });

    const handleDelete = (id, username) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus pengguna "${username}"?`)) {
            deleteMutation.mutate(id);
        }
    };

    if (isError) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-lg">
                Error loading users: {error.message}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manajemen Pengguna</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Kelola akun pengguna dan hak akses sistem
                    </p>
                </div>
                <Link
                    to="/users/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <Plus className="-ml-1 mr-2 h-5 w-5" />
                    Tambah Pengguna
                </Link>
            </div>

            {/* Table */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                {isLoading ? (
                    <div className="p-12 text-center text-gray-500">Memuat data...</div>
                ) : users.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">Tidak ada pengguna ditemukan.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Pengguna
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Role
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
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <span className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                        {user.username.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{user.full_name || user.username}</div>
                                                    <div className="text-sm text-gray-500">{user.email || user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full items-center ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                                    user.role === 'kepala_desa' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {user.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${!user.deleted_at ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                {user.active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex space-x-3">
                                                <Link
                                                    to={`/users/${user.id}/edit`}
                                                    className="text-blue-600 hover:text-blue-900"
                                                    title="Edit"
                                                >
                                                    <Edit className="h-5 w-5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(user.id, user.username)}
                                                    className="text-red-600 hover:text-red-900"
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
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
            {/* (Reusable pagination logic could be extracted) */}
        </div>
    );
};

export default UserListPage;
