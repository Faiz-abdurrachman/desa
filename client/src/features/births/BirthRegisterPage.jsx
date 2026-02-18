import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import birthService from '../../services/birthService';
import citizenService from '../../services/citizenService';
import CitizenSelect from '../../components/common/CitizenSelect';
import {
    GENDER,
    BLOOD_TYPE,
    RELIGION,
    NATIONALITY,
    BIRTH_TYPE,
    BIRTH_ATTENDANT
} from '../../constants/enums';

// Schema
const birthSchema = z.object({
    mother_citizen_id: z.string().min(1, 'Ibu kandung wajib diisi'),
    father_citizen_id: z.string().optional(),
    birth_time: z.string().optional(),
    birth_place_detail: z.string().min(2, 'Tempat kelahiran wajib diisi'),
    birth_type: z.string().min(1, 'Jenis kelahiran wajib diisi'),
    birth_order: z.coerce.number().min(1, 'Anak ke- wajib diisi'),
    birth_weight_grams: z.coerce.number().optional(),
    birth_length_cm: z.coerce.number().optional(),
    birth_attendant: z.string().min(1, 'Penolong kelahiran wajib diisi'),

    // Child Data
    child_nik: z.string().length(16).optional().or(z.literal('')),
    child_name: z.string().min(2, 'Nama bayi wajib diisi'),
    child_birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
    child_gender: z.enum(['L', 'P']),
    child_blood_type: z.string().optional(),
    child_religion: z.string().min(1, 'Agama wajib diisi'),

    // Address (Auto-filled from mother but editable)
    address: z.string().min(5, 'Alamat wajib diisi'),
    rt: z.string().regex(/^\d{3}$/),
    rw: z.string().regex(/^\d{3}$/),
    kelurahan: z.string().min(2),
    kecamatan: z.string().min(2),
    kabupaten: z.string().min(2),
    provinsi: z.string().min(2),
});

const BirthRegisterPage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, setValue, watch, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(birthSchema),
        defaultValues: {
            birth_type: 'Tunggal',
            birth_attendant: 'Bidan',
            child_nationality: 'WNI',
            child_religion: 'Islam',
            child_gender: 'L',
            // Default address placeholder
            kelurahan: 'Desa Sukamakmur',
            kecamatan: 'Kecamatan Sukaresmi',
            kabupaten: 'Kabupaten Cianjur',
            provinsi: 'Jawa Barat',
        }
    });

    // Watch mother ID to fetch her data
    const motherId = watch('mother_citizen_id');

    // Fetch mother data when selected
    React.useEffect(() => {
        const fetchMother = async () => {
            if (motherId) {
                try {
                    const mother = await citizenService.getCitizen(motherId);
                    if (mother) {
                        setValue('address', mother.address);
                        setValue('rt', mother.rt);
                        setValue('rw', mother.rw);
                        setValue('kelurahan', mother.kelurahan);
                        setValue('kecamatan', mother.kecamatan);
                        setValue('kabupaten', mother.kabupaten);
                        setValue('provinsi', mother.provinsi);
                        // Also suggest birth place from mother's address? No, different.

                        // Suggest religion
                        setValue('child_religion', mother.religion);
                    }
                } catch (error) {
                    console.error('Failed to fetch mother data', error);
                }
            }
        };
        fetchMother();
    }, [motherId, setValue]);

    const mutation = useMutation({
        mutationFn: (data) => {
            // Transform flatted form data to nested payload expected by backend
            const payload = {
                mother_citizen_id: data.mother_citizen_id,
                father_citizen_id: data.father_citizen_id || null,
                birth_time: data.birth_time,
                birth_place_detail: data.birth_place_detail,
                birth_type: data.birth_type,
                birth_order: data.birth_order,
                birth_weight_grams: data.birth_weight_grams,
                birth_length_cm: data.birth_length_cm,
                birth_attendant: data.birth_attendant,

                child_data: {
                    nik: data.child_nik || null,
                    full_name: data.child_name,
                    birth_place: data.birth_place_detail, // Use same birth place
                    birth_date: data.child_birth_date,
                    gender: data.child_gender,
                    blood_type: data.child_blood_type,
                    religion: data.child_religion,
                    nationality: 'WNI', // Hardcoded for now
                    address: data.address,
                    rt: data.rt,
                    rw: data.rw,
                    kelurahan: data.kelurahan,
                    kecamatan: data.kecamatan,
                    kabupaten: data.kabupaten,
                    provinsi: data.provinsi,
                }
            };
            return birthService.createBirth(payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['births']);
            queryClient.invalidateQueries(['citizens']);
            toast.success('Kelahiran berhasil diregistrasi');
            navigate('/births');
        },
        onError: (error) => {
            toast.error(`Gagal registrasi: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        mutation.mutate(data);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <button
                    onClick={() => navigate('/births')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    Registrasi Kelahiran Baru
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-8">

                {/* Data Bayi */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Data Bayi
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Nama Lengkap Bayi *</label>
                            <input
                                type="text"
                                {...register('child_name')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.child_name ? 'border-red-500' : ''}`}
                            />
                            {errors.child_name && <p className="mt-1 text-sm text-red-600">{errors.child_name.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tanggal Lahir *</label>
                            <input
                                type="date"
                                {...register('child_birth_date')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.child_birth_date ? 'border-red-500' : ''}`}
                            />
                            {errors.child_birth_date && <p className="mt-1 text-sm text-red-600">{errors.child_birth_date.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Jam Lahir</label>
                            <input
                                type="time"
                                {...register('birth_time')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Jenis Kelamin *</label>
                            <select
                                {...register('child_gender')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                <option value="L">Laki-laki</option>
                                <option value="P">Perempuan</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">NIK Bayi (Jika Sudah Ada)</label>
                            <input
                                type="text"
                                maxLength={16}
                                {...register('child_nik')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                placeholder="Kosongkan jika belum ada"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Golongan Darah</label>
                            <select
                                {...register('child_blood_type')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                <option value="">Tidak Tahu</option>
                                {BLOOD_TYPE?.map(t => <option key={t} value={t}>{t}</option>) ||
                                    ['A', 'B', 'AB', 'O'].map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Agama *</label>
                            <select
                                {...register('child_religion')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                {RELIGION?.map(r => <option key={r} value={r}>{r}</option>) ||
                                    ['Islam', 'Kristen'].map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Data Kelahiran */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Detail Kelahiran
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Tempat Lahir (Detail) *</label>
                            <input
                                type="text"
                                {...register('birth_place_detail')}
                                placeholder="Contoh: RSUD Cianjur / Rumah Bidan"
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.birth_place_detail ? 'border-red-500' : ''}`}
                            />
                            {errors.birth_place_detail && <p className="mt-1 text-sm text-red-600">{errors.birth_place_detail.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Jenis Kelahiran *</label>
                            <select
                                {...register('birth_type')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                {BIRTH_TYPE?.map(t => <option key={t} value={t}>{t}</option>) ||
                                    ['Tunggal', 'Kembar 2'].map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Anak Ke- *</label>
                            <input
                                type="number"
                                min={1}
                                {...register('birth_order')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.birth_order ? 'border-red-500' : ''}`}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Berat (gram)</label>
                            <input
                                type="number"
                                {...register('birth_weight_grams')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Panjang (cm)</label>
                            <input
                                type="number"
                                {...register('birth_length_cm')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Penolong Kelahiran *</label>
                            <select
                                {...register('birth_attendant')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                {BIRTH_ATTENDANT?.map(t => <option key={t} value={t}>{t}</option>) ||
                                    ['Dokter', 'Bidan', 'Lainnya'].map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Data Orang Tua */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Data Orang Tua
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <Controller
                                name="mother_citizen_id"
                                control={control}
                                render={({ field }) => (
                                    <CitizenSelect
                                        label="Ibu Kandung *"
                                        value={field.value}
                                        onChange={field.onChange}
                                        error={errors.mother_citizen_id}
                                        placeholder="Cari Ibu (Nama/NIK)..."
                                    />
                                )}
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                * Data alamat akan otomatis terisi mengikuti data Ibu.
                            </p>
                        </div>

                        <div className="md:col-span-2">
                            <Controller
                                name="father_citizen_id"
                                control={control}
                                render={({ field }) => (
                                    <CitizenSelect
                                        label="Ayah Kandung (Opsional)"
                                        value={field.value}
                                        onChange={field.onChange}
                                        placeholder="Cari Ayah (Nama/NIK)..."
                                    />
                                )}
                            />
                        </div>
                    </div>
                </div>

                {/* Alamat (Auto-filled) */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Alamat Bayi (Sesuai Ibu)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Alamat Lengkap</label>
                            <textarea
                                rows={2}
                                {...register('address')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50"
                                readOnly={false}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">RT</label>
                                <input type="text" {...register('rt')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">RW</label>
                                <input type="text" {...register('rw')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Desa/Kelurahan</label>
                            <input type="text" {...register('kelurahan')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kecamatan</label>
                            <input type="text" {...register('kecamatan')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50" />
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/births')}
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
                        {isSubmitting ? 'Simpan' : 'Simpan Data'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BirthRegisterPage;
