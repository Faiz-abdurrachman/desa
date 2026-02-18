import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import migrationService from '../../services/migrationService';
import CitizenSelect from '../../components/common/CitizenSelect';
import { MIGRATION_TYPE } from '../../constants/enums';

const migrationSchema = z.object({
    citizen_id: z.string().min(1, 'Penduduk wajib diisi'),
    migration_type: z.enum(['Masuk', 'Keluar']),
    migration_date: z.string().min(1, 'Tanggal mutasi wajib diisi'),
    reason: z.string().min(1, 'Alasan pindah wajib diisi'),
    destination_address: z.string().optional(),
    origin_address: z.string().optional(),
}).refine(data => {
    if (data.migration_type === 'Keluar' && !data.destination_address) return false;
    if (data.migration_type === 'Masuk' && !data.origin_address) return false;
    return true;
}, {
    message: "Alamat asal/tujuan wajib diisi sesuai jenis mutasi",
    path: ["destination_address"], // highlight one field if error
});

const MigrationCreatePage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(migrationSchema),
        defaultValues: {
            migration_type: 'Keluar',
        }
    });

    const migrationType = watch('migration_type');

    const mutation = useMutation({
        mutationFn: migrationService.createMigration,
        onSuccess: () => {
            queryClient.invalidateQueries(['migrations']);
            toast.success('Pengajuan mutasi berhasil dibuat');
            navigate('/migrations');
        },
        onError: (error) => {
            toast.error(`Gagal mengajukan mutasi: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        // Clean up payload based on type
        const payload = { ...data };
        if (payload.migration_type === 'Keluar') {
            delete payload.origin_address;
        } else {
            delete payload.destination_address;
        }
        mutation.mutate(payload);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <button
                    onClick={() => navigate('/migrations')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    Pengajuan Mutasi Penduduk
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-8">

                <div className="space-y-6">
                    <div>
                        <Controller
                            name="citizen_id"
                            control={control}
                            render={({ field }) => (
                                <CitizenSelect
                                    label="Pilih Penduduk *"
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.citizen_id}
                                    placeholder="Cari penduduk..."
                                    filters={{ status: 'active' }} // Filter active citizens
                                />
                            )}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Jenis Mutasi *</label>
                        <select
                            {...register('migration_type')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        >
                            <option value="Keluar">Pindah Keluar (Out)</option>
                            <option value="Masuk">Pindah Masuk (In)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tanggal Mutasi *</label>
                        <input
                            type="date"
                            {...register('migration_date')}
                            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.migration_date ? 'border-red-500' : ''}`}
                        />
                        {errors.migration_date && <p className="mt-1 text-sm text-red-600">{errors.migration_date.message}</p>}
                    </div>

                    {migrationType === 'Keluar' ? (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Alamat Tujuan Pindah *</label>
                            <textarea
                                rows={3}
                                {...register('destination_address')}
                                placeholder="Isikan alamat lengkap tujuan pindah"
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.destination_address ? 'border-red-500' : ''}`}
                            />
                            {errors.destination_address && <p className="mt-1 text-sm text-red-600">{errors.destination_address.message}</p>}
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Alamat Asal *</label>
                            <textarea
                                rows={3}
                                {...register('origin_address')}
                                placeholder="Isikan alamat lengkap asal sebelum pindah ke desa ini"
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.origin_address ? 'border-red-500' : ''}`}
                            />
                            <p className="mt-1 text-xs text-yellow-600">
                                * Catatan: Untuk 'Masuk', pastikan data penduduk sudah ada di database (misalnya baru didaftarkan).
                            </p>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Alasan Pindah *</label>
                        <textarea
                            rows={2}
                            {...register('reason')}
                            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.reason ? 'border-red-500' : ''}`}
                        />
                        {errors.reason && <p className="mt-1 text-sm text-red-600">{errors.reason.message}</p>}
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/migrations')}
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
                        {isSubmitting ? 'Simpan' : 'Ajukan Mutasi'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default MigrationCreatePage;
