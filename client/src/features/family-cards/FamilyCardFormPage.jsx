import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import familyCardService from '../../services/familyCardService';
import CitizenSelect from '../../components/common/CitizenSelect';

const familyCardSchema = z.object({
    kk_number: z.string().length(16, 'No. KK harus 16 digit').regex(/^\d+$/, 'No. KK harus berupa angka'),
    head_citizen_id: z.string().min(1, 'Kepala Keluarga wajib diisi'),
    address: z.string().min(5, 'Alamat minimal 5 karakter'),
    rt: z.string().regex(/^\d{3}$/, 'RT harus 3 digit angka (contoh: 001)'),
    rw: z.string().regex(/^\d{3}$/, 'RW harus 3 digit angka (contoh: 001)'),
    kelurahan: z.string().min(2, 'Kelurahan wajib diisi'),
    kecamatan: z.string().min(2, 'Kecamatan wajib diisi'),
    kabupaten: z.string().min(2, 'Kabupaten wajib diisi'),
    provinsi: z.string().min(2, 'Provinsi wajib diisi'),
    postal_code: z.string().regex(/^\d{5}$/, 'Kode pos harus 5 digit'),
});

const FamilyCardFormPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, formState: { errors, isSubmitting }, reset, setValue } = useForm({
        resolver: zodResolver(familyCardSchema),
        defaultValues: {
            kelurahan: 'Desa Sukamakmur',
            kecamatan: 'Kecamatan Sukaresmi',
            kabupaten: 'Kabupaten Cianjur',
            provinsi: 'Jawa Barat',
        }
    });

    // Fetch data if edit mode
    const { isLoading: isLoadingData } = useQuery({
        queryKey: ['family-card', id],
        queryFn: () => familyCardService.getFamilyCard(id),
        enabled: isEditMode,
        onSuccess: (data) => {
            // Backend returns head_citizen object, we need ID for form
            const formData = {
                ...data,
                head_citizen_id: data.head_citizen_id // Ensure this matches API response
            };
            reset(formData);
        }
    });

    // Create mutation
    const createMutation = useMutation({
        mutationFn: familyCardService.createFamilyCard,
        onSuccess: () => {
            queryClient.invalidateQueries(['family-cards']);
            toast.success('Kartu Keluarga berhasil dibuat');
            navigate('/family-cards');
        },
        onError: (error) => {
            toast.error(`Gagal membuat KK: ${error.response?.data?.message || error.message}`);
        }
    });

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: (data) => familyCardService.updateFamilyCard(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['family-cards']);
            queryClient.invalidateQueries(['family-card', id]);
            toast.success('Kartu Keluarga berhasil diperbarui');
            navigate('/family-cards');
        },
        onError: (error) => {
            toast.error(`Gagal memperbarui KK: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        if (isEditMode) {
            updateMutation.mutate(data);
        } else {
            createMutation.mutate(data);
        }
    };

    if (isEditMode && isLoadingData) {
        return <div className="p-8 text-center">Memuat data...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <button
                    onClick={() => navigate('/family-cards')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    {isEditMode ? 'Edit Kartu Keluarga' : 'Buat Kartu Keluarga Baru'}
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-8">

                {/* Informasi KK */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Informasi Kartu Keluarga
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nomor KK *</label>
                            <input
                                type="text"
                                maxLength={16}
                                {...register('kk_number')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.kk_number ? 'border-red-500' : ''}`}
                            />
                            {errors.kk_number && <p className="mt-1 text-sm text-red-600">{errors.kk_number.message}</p>}
                        </div>

                        <div className="md:col-span-2">
                            <Controller
                                name="head_citizen_id"
                                control={control}
                                render={({ field }) => (
                                    <CitizenSelect
                                        label="Kepala Keluarga *"
                                        value={field.value}
                                        onChange={(val) => field.onChange(val)}
                                        error={errors.head_citizen_id}
                                        placeholder="Cari kepala keluarga (Nama/NIK)..."
                                    />
                                )}
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                * Pastikan warga yang dipilih belum memiliki KK.
                            </p>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Alamat Lengkap *</label>
                            <textarea
                                rows={2}
                                {...register('address')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.address ? 'border-red-500' : ''}`}
                            />
                            {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">RT *</label>
                                <input
                                    type="text"
                                    maxLength={3}
                                    placeholder="001"
                                    {...register('rt')}
                                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.rt ? 'border-red-500' : ''}`}
                                />
                                {errors.rt && <p className="mt-1 text-sm text-red-600">{errors.rt.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">RW *</label>
                                <input
                                    type="text"
                                    maxLength={3}
                                    placeholder="001"
                                    {...register('rw')}
                                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.rw ? 'border-red-500' : ''}`}
                                />
                                {errors.rw && <p className="mt-1 text-sm text-red-600">{errors.rw.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kode Pos *</label>
                            <input
                                type="text"
                                maxLength={5}
                                {...register('postal_code')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.postal_code ? 'border-red-500' : ''}`}
                            />
                            {errors.postal_code && <p className="mt-1 text-sm text-red-600">{errors.postal_code.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kelurahan/Desa *</label>
                            <input
                                type="text"
                                {...register('kelurahan')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kecamatan *</label>
                            <input
                                type="text"
                                {...register('kecamatan')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kabupaten *</label>
                            <input
                                type="text"
                                {...register('kabupaten')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Provinsi *</label>
                            <input
                                type="text"
                                {...register('provinsi')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/family-cards')}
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
                        {isSubmitting ? 'Menyimpan...' : 'Simpan Data'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FamilyCardFormPage;
