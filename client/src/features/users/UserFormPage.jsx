import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import userService from '../../services/userService';
import { ROLE } from '../../constants/enums';

const userSchema = z.object({
    username: z.string().min(3, 'Username minimal 3 karakter'),
    full_name: z.string().min(1, 'Nama lengkap wajib diisi'),
    role: z.enum(ROLE || ['admin', 'operator', 'kepala_desa', 'user']),
    password: z.string().optional(), // Optional for edit
}).refine(data => {
    // If creating, password is required
    // We'll handle this check conditionally in component or just enforce min length if provided
    if (data.password && data.password.length < 6) return false;
    return true;
}, {
    message: "Password minimal 6 karakter",
    path: ["password"]
});

const UserFormPage = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(userSchema),
        defaultValues: {
            role: 'operator',
            active: true
        }
    });

    // Fetch user if edit mode
    useQuery({
        queryKey: ['user', id],
        queryFn: () => userService.getUser(id),
        enabled: isEditMode,
        onSuccess: (data) => {
            reset({
                username: data.username,
                full_name: data.full_name,
                role: data.role,
            });
        }
    });

    const mutation = useMutation({
        mutationFn: (data) => {
            if (isEditMode) {
                // Remove password if empty to avoid updating it
                if (!data.password) delete data.password;
                return userService.updateUser(id, data);
            }
            return userService.createUser(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            toast.success(`Pengguna berhasil ${isEditMode ? 'diperbarui' : 'dibuat'}`);
            navigate('/users');
        },
        onError: (error) => {
            toast.error(`Gagal menyimpan pengguna: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        if (!isEditMode && !data.password) {
            toast.error("Password wajib diisi untuk pengguna baru");
            return;
        }
        mutation.mutate(data);
    };

    return (
        <div className="max-w-xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <button
                    onClick={() => navigate('/users')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    {isEditMode ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-6">

                <div>
                    <label className="block text-sm font-medium text-gray-700">Username *</label>
                    <input
                        type="text"
                        {...register('username')}
                        disabled={isEditMode} // Cannot change username usually
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                    {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Lengkap *</label>
                    <input
                        type="text"
                        {...register('full_name')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                    {errors.full_name && <p className="mt-1 text-sm text-red-600">{errors.full_name.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Role *</label>
                    <select
                        {...register('role')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    >
                        {ROLE?.map(role => (
                            <option key={role} value={role}>{role}</option>
                        ))}
                    </select>
                    {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        {isEditMode ? 'Password (Kosongkan jika tidak ingin mengubah)' : 'Password *'}
                    </label>
                    <input
                        type="password"
                        {...register('password')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                    {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/users')}
                        className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
                    >
                        <Save className="h-5 w-5 mr-2" />
                        {isSubmitting ? 'Simpan' : (isEditMode ? 'Update' : 'Buat')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserFormPage;
