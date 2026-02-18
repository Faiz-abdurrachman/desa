import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import deathService from '../../services/deathService';
import CitizenSelect from '../../components/common/CitizenSelect';
import { DEATH_CAUSE } from '../../constants/enums';

const deathSchema = z.object({
    citizen_id: z.string().min(1, 'Penduduk wajib diisi'),
    death_date: z.string().min(1, 'Tanggal meninggal wajib diisi'),
    death_time: z.string().min(1, 'Waktu meninggal wajib diisi'),
    death_place: z.string().min(1, 'Tempat meninggal wajib diisi'),
    death_cause: z.string().min(1, 'Penyebab kematian wajib diisi'),
    death_certificate_no: z.string().optional(),
    reporter_citizen_id: z.string().optional(),
    notes: z.string().optional(),
});

const DeathRegisterPage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(deathSchema),
        defaultValues: {
            death_cause: 'Sakit',
        }
    });

    const mutation = useMutation({
        mutationFn: deathService.createDeath,
        onSuccess: () => {
            queryClient.invalidateQueries(['deaths']);
            queryClient.invalidateQueries(['citizens']); // Status updated
            toast.success('Kematian berhasil dicatat');
            navigate('/deaths');
        },
        onError: (error) => {
            toast.error(`Gagal mencatat kematian: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        mutation.mutate(data);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <button
                    onClick={() => navigate('/deaths')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    Registrasi Kematian
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-8">

                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Data Almarhum/ah
                    </h3>

                    <div className="space-y-6">
                        <div>
                            <Controller
                                name="citizen_id"
                                control={control}
                                render={({ field }) => (
                                    <CitizenSelect
                                        label="Cari Penduduk *"
                                        value={field.value}
                                        onChange={field.onChange}
                                        error={errors.citizen_id}
                                        placeholder="Ketik nama atau NIK..."
                                        filters={{ status: 'active' }} // Only active citizens
                                    />
                                )}
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                * Hanya penduduk dengan status AKTIF yang dapat dipilih.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Tanggal Meninggal *</label>
                                <input
                                    type="date"
                                    {...register('death_date')}
                                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 ${errors.death_date ? 'border-red-500' : ''}`}
                                />
                                {errors.death_date && <p className="mt-1 text-sm text-red-600">{errors.death_date.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Waktu Meninggal *</label>
                                <input
                                    type="time"
                                    {...register('death_time')}
                                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 ${errors.death_time ? 'border-red-500' : ''}`}
                                />
                                {errors.death_time && <p className="mt-1 text-sm text-red-600">{errors.death_time.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tempat Meninggal *</label>
                            <input
                                type="text"
                                {...register('death_place')}
                                placeholder="Rumah / Rumah Sakit / Lainnya"
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 ${errors.death_place ? 'border-red-500' : ''}`}
                            />
                            {errors.death_place && <p className="mt-1 text-sm text-red-600">{errors.death_place.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Penyebab Kematian *</label>
                            <select
                                {...register('death_cause')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                            >
                                {DEATH_CAUSE?.map(c => <option key={c} value={c}>{c}</option>) ||
                                    ['Sakit', 'Kecelakaan', 'Lainnya'].map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nomor Surat Keterangan Kematian</label>
                            <input
                                type="text"
                                {...register('death_certificate_no')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Catatan Tamabahan</label>
                            <textarea
                                rows={3}
                                {...register('notes')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                            />
                        </div>

                        <div>
                            <Controller
                                name="reporter_citizen_id"
                                control={control}
                                render={({ field }) => (
                                    <CitizenSelect
                                        label="Pelapor (Opsional)"
                                        value={field.value}
                                        onChange={field.onChange}
                                        placeholder="Cari Pelapor..."
                                    />
                                )}
                            />
                        </div>

                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/deaths')}
                        className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-400"
                    >
                        <Save className="h-5 w-5 mr-2" />
                        {isSubmitting ? 'Menyimpan...' : 'Simpan Data'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default DeathRegisterPage;
