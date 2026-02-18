import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import citizenService from '../../services/citizenService';
import {
    GENDER,
    BLOOD_TYPE,
    RELIGION,
    MARITAL_STATUS,
    EDUCATION_LEVEL,
    NATIONALITY,
    CITIZEN_STATUS
} from '../../constants/enums';

// Schema validation using Zod
const citizenSchema = z.object({
    nik: z.string().length(16, 'NIK harus 16 digit').regex(/^\d+$/, 'NIK harus berupa angka'),
    full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
    birth_place: z.string().min(2, 'Tempat lahir minimal 2 karakter'),
    birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
    gender: z.enum(['L', 'P'], { errorMap: () => ({ message: 'Pilih jenis kelamin' }) }),
    blood_type: z.string().optional(),
    religion: z.string().min(1, 'Pilih agama'),
    marital_status: z.string().min(1, 'Pilih status perkawinan'),
    education_level: z.string().min(1, 'Pilih pendidikan'),
    occupation: z.string().optional(),
    nationality: z.enum(['WNI', 'WNA']),
    address: z.string().min(5, 'Alamat minimal 5 karakter'),
    rt: z.string().regex(/^\d{3}$/, 'RT harus 3 digit angka (contoh: 001)'),
    rw: z.string().regex(/^\d{3}$/, 'RW harus 3 digit angka (contoh: 001)'),
    kelurahan: z.string().min(2, 'Kelurahan wajib diisi'),
    kecamatan: z.string().min(2, 'Kecamatan wajib diisi'),
    kabupaten: z.string().min(2, 'Kabupaten wajib diisi'),
    provinsi: z.string().min(2, 'Provinsi wajib diisi'),
    postal_code: z.string().regex(/^\d{5}$/, 'Kode pos haurs 5 digit').optional().or(z.literal('')),
    phone: z.string().optional(),
    mother_nik: z.string().length(16).regex(/^\d+$/).optional().or(z.literal('')),
    father_nik: z.string().length(16).regex(/^\d+$/).optional().or(z.literal('')),
    status: z.string().optional(),
});

const CitizenFormPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;
    const queryClient = useQueryClient();

    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue } = useForm({
        resolver: zodResolver(citizenSchema),
        defaultValues: {
            nationality: 'WNI',
            kelurahan: 'Desa Sukamakmur',
            kecamatan: 'Kecamatan Sukaresmi',
            kabupaten: 'Kabupaten Cianjur',
            provinsi: 'Jawa Barat',
            status: 'active'
        }
    });

    // Fetch data if edit mode
    const { data: citizen, isLoading: isLoadingData } = useQuery({
        queryKey: ['citizen', id],
        queryFn: () => citizenService.getCitizen(id),
        enabled: isEditMode,
        onSuccess: (data) => {
            // Format date for input field (YYYY-MM-DD)
            const formattedData = {
                ...data,
                birth_date: data.birth_date ? new Date(data.birth_date).toISOString().split('T')[0] : '',
            };
            reset(formattedData);
        }
    });

    // Create mutation
    const createMutation = useMutation({
        mutationFn: citizenService.createCitizen,
        onSuccess: () => {
            queryClient.invalidateQueries(['citizens']);
            toast.success('Data penduduk berhasil ditambahkan');
            navigate('/citizens');
        },
        onError: (error) => {
            toast.error(`Gagal menambahkan: ${error.response?.data?.message || error.message}`);
        }
    });

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: (data) => citizenService.updateCitizen(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['citizens']);
            queryClient.invalidateQueries(['citizen', id]);
            toast.success('Data penduduk berhasil diperbarui');
            navigate('/citizens');
        },
        onError: (error) => {
            toast.error(`Gagal memperbarui: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        // Handle empty strings for optional fields
        if (!data.blood_type) data.blood_type = null;
        if (!data.mother_nik) data.mother_nik = null;
        if (!data.father_nik) data.father_nik = null;
        if (!data.phone) data.phone = null;
        if (!data.postal_code) data.postal_code = null;
        if (!data.occupation) data.occupation = null;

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
                    onClick={() => navigate('/citizens')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    {isEditMode ? 'Edit Data Penduduk' : 'Tambah Penduduk Baru'}
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-8">

                {/* Identitas Diri */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Identitas Diri
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">NIK *</label>
                            <input
                                type="text"
                                maxLength={16}
                                {...register('nik')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.nik ? 'border-red-500' : ''}`}
                            />
                            {errors.nik && <p className="mt-1 text-sm text-red-600">{errors.nik.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nama Lengkap *</label>
                            <input
                                type="text"
                                {...register('full_name')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.full_name ? 'border-red-500' : ''}`}
                            />
                            {errors.full_name && <p className="mt-1 text-sm text-red-600">{errors.full_name.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tempat Lahir *</label>
                            <input
                                type="text"
                                {...register('birth_place')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.birth_place ? 'border-red-500' : ''}`}
                            />
                            {errors.birth_place && <p className="mt-1 text-sm text-red-600">{errors.birth_place.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tanggal Lahir *</label>
                            <input
                                type="date"
                                {...register('birth_date')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.birth_date ? 'border-red-500' : ''}`}
                            />
                            {errors.birth_date && <p className="mt-1 text-sm text-red-600">{errors.birth_date.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Jenis Kelamin *</label>
                            <select
                                {...register('gender')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.gender ? 'border-red-500' : ''}`}
                            >
                                <option value="">Pilih</option>
                                <option value="L">Laki-laki</option>
                                <option value="P">Perempuan</option>
                            </select>
                            {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Golongan Darah</label>
                            <select
                                {...register('blood_type')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                <option value="">Tidak Tahu / Belum Ada</option>
                                {BLOOD_TYPE?.map(t => <option key={t} value={t}>{t}</option>) ||
                                    ['A', 'B', 'AB', 'O'].map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Agama *</label>
                            <select
                                {...register('religion')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.religion ? 'border-red-500' : ''}`}
                            >
                                <option value="">Pilih</option>
                                <option value="Islam">Islam</option>
                                <option value="Kristen">Kristen</option>
                                <option value="Katolik">Katolik</option>
                                <option value="Hindu">Hindu</option>
                                <option value="Budha">Budha</option>
                                <option value="Konghucu">Konghucu</option>
                                <option value="Kepercayaan">Kepercayaan</option>
                            </select>
                            {errors.religion && <p className="mt-1 text-sm text-red-600">{errors.religion.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status Perkawinan *</label>
                            <select
                                {...register('marital_status')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.marital_status ? 'border-red-500' : ''}`}
                            >
                                <option value="">Pilih</option>
                                <option value="Belum Kawin">Belum Kawin</option>
                                <option value="Kawin">Kawin</option>
                                <option value="Cerai Hidup">Cerai Hidup</option>
                                <option value="Cerai Mati">Cerai Mati</option>
                            </select>
                            {errors.marital_status && <p className="mt-1 text-sm text-red-600">{errors.marital_status.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kewarganegaraan *</label>
                            <select
                                {...register('nationality')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                <option value="WNI">WNI</option>
                                <option value="WNA">WNA</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Pekerjaan</label>
                            <input
                                type="text"
                                {...register('occupation')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Pendidikan Terakhir *</label>
                            <select
                                {...register('education_level')}
                                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.education_level ? 'border-red-500' : ''}`}
                            >
                                <option value="">Pilih</option>
                                {[
                                    'Tidak/Belum Sekolah',
                                    'Belum Tamat SD/Sederajat',
                                    'Tamat SD/Sederajat',
                                    'SLTP/Sederajat',
                                    'SLTA/Sederajat',
                                    'Diploma I/II',
                                    'Akademi/Diploma III/Sarjana Muda',
                                    'Diploma IV/Strata I',
                                    'Strata II',
                                    'Strata III',
                                ].map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                            {errors.education_level && <p className="mt-1 text-sm text-red-600">{errors.education_level.message}</p>}
                        </div>
                    </div>
                </div>

                {/* Alamat */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Alamat Domisili
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                            <label className="block text-sm font-medium text-gray-700">Kode Pos</label>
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

                {/* Data Tambahan */}
                <div>
                    <h3 className="text-lg font-medium leading-6 text-gray-900 border-b pb-2 mb-4">
                        Data Tambahan
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nomor Telepon</label>
                            <input
                                type="text"
                                {...register('phone')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status Penduduk</label>
                            <select
                                {...register('status')}
                                disabled={!isEditMode}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
                            >
                                <option value="active">Aktif</option>
                                <option value="deceased">Meninggal</option>
                                <option value="migrated_out">Pindah</option>
                                <option value="inactive">Non-aktif</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">NIK Ibu Kandung</label>
                            <input
                                type="text"
                                maxLength={16}
                                {...register('mother_nik')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                placeholder="Opsional"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">NIK Ayah Kandung</label>
                            <input
                                type="text"
                                maxLength={16}
                                {...register('father_nik')}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                placeholder="Opsional"
                            />
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/citizens')}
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

export default CitizenFormPage;
