import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save, FileText } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import letterService from '../../services/letterService';
import CitizenSelect from '../../components/common/CitizenSelect';
import { LETTER_TEMPLATE_CODES } from '../../constants/enums';

const letterSchema = z.object({
    citizen_id: z.string().min(1, 'Penduduk wajib diisi'),
    template_code: z.string().min(1, 'Jenis surat wajib diisi'),
    purpose: z.string().min(1, 'Keperluan wajib diisi'),
    // Extra data fields (optional depending on template)
    business_name: z.string().optional(),
    business_type: z.string().optional(),
    remarks: z.string().optional(),
});

const LetterCreatePage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    // Template Options
    const templates = [
        { code: 'SKD', name: 'Surat Keterangan Domisili' },
        { code: 'SKU', name: 'Surat Keterangan Usaha' },
        { code: 'SKTM', name: 'Surat Keterangan Tidak Mampu' },
        { code: 'SKL', name: 'Surat Keterangan Kelahiran' },
        { code: 'SKKM', name: 'Surat Keterangan Kematian' },
        { code: 'SP', name: 'Surat Pengantar' },
        { code: 'SKBM', name: 'Surat Keterangan Belum Menikah' },
        { code: 'SKP', name: 'Surat Keterangan Pindah' },
    ];

    const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(letterSchema),
        defaultValues: {
            template_code: '',
        }
    });

    const selectedTemplate = watch('template_code');

    const mutation = useMutation({
        mutationFn: (data) => {
            // Construct payload
            const payload = {
                template_code: data.template_code,
                citizen_id: data.citizen_id,
                purpose: data.purpose,
                extra_data: {
                    business_name: data.business_name,
                    business_type: data.business_type,
                    remarks: data.remarks
                }
            };
            return letterService.generateLetter(payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['letters']);
            toast.success('Surat berhasil dibuat');
            navigate('/letters');
        },
        onError: (error) => {
            toast.error(`Gagal membuat surat: ${error.response?.data?.message || error.message}`);
        }
    });

    const onSubmit = (data) => {
        mutation.mutate(data);
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <button
                    onClick={() => navigate('/letters')}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                    Buat Surat Baru
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow rounded-lg p-6 space-y-8">

                <div className="space-y-6">

                    {/* Template Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Jenis Surat *</label>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                            {templates.map((t) => (
                                <div key={t.code} className="relative">
                                    <input
                                        type="radio"
                                        value={t.code}
                                        {...register('template_code')}
                                        id={`template-${t.code}`}
                                        className="peer sr-only"
                                    />
                                    <label
                                        htmlFor={`template-${t.code}`}
                                        className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 peer-checked:border-blue-500 peer-checked:ring-1 peer-checked:ring-blue-500 peer-checked:bg-blue-50"
                                    >
                                        <div className="p-2 bg-blue-100 rounded-full mr-3">
                                            <FileText className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <span className="block text-sm font-medium text-gray-900">{t.name}</span>
                                            <span className="block text-xs text-gray-500">{t.code}</span>
                                        </div>
                                    </label>
                                </div>
                            ))}
                        </div>
                        {errors.template_code && <p className="mt-1 text-sm text-red-600">{errors.template_code.message}</p>}
                    </div>

                    {/* Common Data */}
                    <div className="border-t pt-6">
                        <Controller
                            name="citizen_id"
                            control={control}
                            render={({ field }) => (
                                <CitizenSelect
                                    label="Pilih Pemohon (Penduduk) *"
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.citizen_id}
                                    placeholder="Cari penduduk..."
                                    filters={{ status: 'active' }}
                                />
                            )}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Keperluan Surat *</label>
                        <textarea
                            rows={2}
                            {...register('purpose')}
                            placeholder="Contoh: Persyaratan melamar pekerjaan, Persyaratan administrasi bank, dll."
                            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.purpose ? 'border-red-500' : ''}`}
                        />
                        {errors.purpose && <p className="mt-1 text-sm text-red-600">{errors.purpose.message}</p>}
                    </div>

                    {/* Template Specific Fields */}
                    {selectedTemplate === 'SKU' && (
                        <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-4">
                            <h4 className="text-sm font-medium text-gray-900">Data Tambahan SKU (Usaha)</h4>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nama Usaha</label>
                                <input
                                    type="text"
                                    {...register('business_name')}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Jenis Usaha</label>
                                <input
                                    type="text"
                                    {...register('business_type')}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* General Remarks */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Keterangan Tambahan (Opsional)</label>
                        <textarea
                            rows={2}
                            {...register('remarks')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                    </div>

                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/letters')}
                        className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
                    >
                        <FileText className="h-5 w-5 mr-2" />
                        {isSubmitting ? 'Memproses...' : 'Buat Surat'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LetterCreatePage;
