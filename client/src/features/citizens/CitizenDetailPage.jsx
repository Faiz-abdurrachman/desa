import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit, Printer } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import citizenService from '../../services/citizenService';

const DetailItem = ({ label, value }) => (
    <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5 border-b border-gray-100 last:border-0">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value || '-'}</dd>
    </div>
);

const CitizenDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: citizen, isLoading, isError, error } = useQuery({
        queryKey: ['citizen', id],
        queryFn: () => citizenService.getCitizen(id),
    });

    if (isLoading) return <div className="p-8 text-center text-gray-500">Memuat data...</div>;
    if (isError) return <div className="p-8 text-center text-red-500">Error: {error.message}</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate('/citizens')}
                        className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Detail Penduduk</h1>
                        <p className="text-sm text-gray-500">
                            NIK: {citizen.nik}
                        </p>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Link
                        to={`/citizens/${citizen.id}/edit`}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                        <Edit className="-ml-1 mr-2 h-4 w-4" />
                        Edit
                    </Link>
                    <button
                        onClick={() => window.print()}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                        <Printer className="-ml-1 mr-2 h-4 w-4" />
                        Cetak
                    </button>
                </div>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 flex justify-between">
                    <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Informasi Pribadi</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">Detail data diri penduduk.</p>
                    </div>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full h-6 items-center ${citizen.status === 'active' ? 'bg-green-100 text-green-800' :
                            citizen.status === 'deceased' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                        }`}>
                        {citizen.status === 'active' ? 'Aktif' :
                            citizen.status === 'deceased' ? 'Meninggal' :
                                citizen.status === 'migrated_out' ? 'Pindah' : 'Non-aktif'}
                    </span>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200 px-4 sm:px-6">
                        <DetailItem label="Nama Lengkap" value={citizen.full_name} />
                        <DetailItem label="NIK" value={citizen.nik} />
                        <DetailItem label="Tempat, Tanggal Lahir" value={`${citizen.birth_place}, ${format(new Date(citizen.birth_date), 'dd MMMM yyyy', { locale: idLocale })}`} />
                        <DetailItem label="Jenis Kelamin" value={citizen.gender === 'L' ? 'Laki-laki' : 'Perempuan'} />
                        <DetailItem label="Golongan Darah" value={citizen.blood_type} />
                        <DetailItem label="Agama" value={citizen.religion} />
                        <DetailItem label="Status Perkawinan" value={citizen.marital_status} />
                        <DetailItem label="Pendidikan Terakhir" value={citizen.education_level} />
                        <DetailItem label="Pekerjaan" value={citizen.occupation} />
                        <DetailItem label="Kewarganegaraan" value={citizen.nationality} />
                        <DetailItem label="Nomor Telepon" value={citizen.phone} />
                    </dl>
                </div>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Alamat & Lokasi</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Keterangan domisili penduduk.</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200 px-4 sm:px-6">
                        <DetailItem label="Alamat Lengkap" value={citizen.address} />
                        <DetailItem label="RT / RW" value={`${citizen.rt} / ${citizen.rw}`} />
                        <DetailItem label="Kelurahan/Desa" value={citizen.kelurahan} />
                        <DetailItem label="Kecamatan" value={citizen.kecamatan} />
                        <DetailItem label="Kabupaten/Kota" value={citizen.kabupaten} />
                        <DetailItem label="Provinsi" value={citizen.provinsi} />
                        <DetailItem label="Kode Pos" value={citizen.postal_code} />
                    </dl>
                </div>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Data Keluarga</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Informasi orang tua kandung.</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200 px-4 sm:px-6">
                        <DetailItem label="NIK Ayah" value={citizen.father_nik} />
                        <DetailItem label="NIK Ibu" value={citizen.mother_nik} />
                    </dl>
                </div>
            </div>
        </div>
    );
};

export default CitizenDetailPage;
