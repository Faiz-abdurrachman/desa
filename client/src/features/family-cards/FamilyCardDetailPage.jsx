import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import familyCardService from '../../services/familyCardService';
import CitizenSelect from '../../components/common/CitizenSelect';
import { FAMILY_RELATIONSHIP } from '../../constants/enums';

const AddMemberForm = ({ familyCardId, onCancel }) => {
    const [citizenId, setCitizenId] = useState('');
    const [relationship, setRelationship] = useState('Anak');
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data) => familyCardService.addMember(familyCardId, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['family-card', familyCardId]);
            toast.success('Anggota keluarga berhasil ditambahkan');
            onCancel();
        },
        onError: (error) => {
            toast.error(`Gagal menambahkan anggota: ${error.response?.data?.message || error.message}`);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!citizenId) {
            toast.error('Pilih penduduk terlebih dahulu');
            return;
        }
        mutation.mutate({ citizen_id: citizenId, relationship });
    };

    return (
        <div className="bg-gray-50 p-4 rounded-md border border-gray-200 mt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Tambah Anggota Keluarga</h4>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <CitizenSelect
                        label="Cari Penduduk"
                        value={citizenId}
                        onChange={setCitizenId}
                        placeholder="Ketik nama atau NIK..."
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Hubungan Keluarga</label>
                    <select
                        value={relationship}
                        onChange={(e) => setRelationship(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    >
                        {FAMILY_RELATIONSHIP?.map(r => <option key={r} value={r}>{r}</option>) ||
                            ['Istri', 'Suami', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain'].map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                </div>
                <div className="flex justify-end space-x-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={mutation.isPending}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:bg-blue-400"
                    >
                        {mutation.isPending ? 'Menyimpan...' : 'Tambahkan'}
                    </button>
                </div>
            </form>
        </div>
    );
};

const FamilyCardDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [showAddMember, setShowAddMember] = useState(false);
    const queryClient = useQueryClient();

    const { data: familyCard, isLoading, isError, error } = useQuery({
        queryKey: ['family-card', id],
        queryFn: () => familyCardService.getFamilyCard(id),
    });

    const removeMemberMutation = useMutation({
        mutationFn: (citizenId) => familyCardService.removeMember(id, citizenId),
        onSuccess: () => {
            queryClient.invalidateQueries(['family-card', id]);
            toast.success('Anggota keluarga berhasil dihapus');
        },
        onError: (error) => {
            toast.error(`Gagal menghapus anggota: ${error.response?.data?.message || error.message}`);
        }
    });

    const handleRemoveMember = (citizenId, name) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus ${name} dari Kartu Keluarga ini?`)) {
            removeMemberMutation.mutate(citizenId);
        }
    };

    if (isLoading) return <div className="p-8 text-center text-gray-500">Memuat data...</div>;
    if (isError) return <div className="p-8 text-center text-red-500">Error: {error.message}</div>;

    const members = familyCard.members || [];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate('/family-cards')}
                        className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Detail Kartu Keluarga</h1>
                        <p className="text-sm text-gray-500">
                            No. KK: <span className="font-mono text-gray-900 font-medium">{familyCard.kk_number}</span>
                        </p>
                    </div>
                </div>
                <div>
                    <Link
                        to={`/family-cards/${familyCard.id}/edit`}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                        <Edit className="-ml-1 mr-2 h-4 w-4" />
                        Edit Header
                    </Link>
                </div>
            </div>

            {/* Info KK */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Informasi Kepala Keluarga & Alamat</h3>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200 px-4 sm:px-6">
                        <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                            <dt className="text-sm font-medium text-gray-500">Kepala Keluarga</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 font-medium">
                                {familyCard.head_name} <span className="text-gray-500 font-normal">({familyCard.head_nik})</span>
                            </dd>
                        </div>
                        <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                            <dt className="text-sm font-medium text-gray-500">Alamat</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                {familyCard.address}, RT {familyCard.rt} / RW {familyCard.rw}
                                <br />
                                {familyCard.kelurahan}, {familyCard.kecamatan}
                                <br />
                                {familyCard.kabupaten}, {familyCard.provinsi}
                                <br />
                                Kode Pos: {familyCard.postal_code}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>

            {/* Anggota Keluarga */}
            <div className="bg-white shadow overflow-hidden rounded-lg border border-gray-200">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-center border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Anggota Keluarga ({members.length})</h3>
                    {!showAddMember && (
                        <button
                            onClick={() => setShowAddMember(true)}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none"
                        >
                            <UserPlus className="-ml-0.5 mr-2 h-4 w-4" />
                            Tambah Anggota
                        </button>
                    )}
                </div>

                {showAddMember && (
                    <div className="px-4 pb-4 border-b border-gray-200">
                        <AddMemberForm
                            familyCardId={id}
                            onCancel={() => setShowAddMember(false)}
                        />
                    </div>
                )}

                <ul className="divide-y divide-gray-200">
                    {members.length === 0 ? (
                        <li className="px-4 py-8 text-center text-gray-500">
                            Belum ada anggota keluarga lainnya.
                        </li>
                    ) : (
                        members.map((member) => (
                            <li key={member.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Link to={`/citizens/${member.id}`} className="block hover:underline">
                                            <p className="text-sm font-medium text-blue-600 truncate">{member.full_name}</p>
                                            <p className="text-sm text-gray-500 flex items-center">
                                                {member.nik} &bull; {member.gender === 'L' ? 'Laki-laki' : 'Perempuan'} &bull; {format(new Date(member.birth_date), 'dd MMM yyyy', { locale: idLocale })}
                                            </p>
                                        </Link>
                                        <span className={`ml-3 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${member.relationship === 'Kepala Keluarga' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {member.relationship}
                                        </span>
                                    </div>
                                    {member.relationship !== 'Kepala Keluarga' && (
                                        <button
                                            onClick={() => handleRemoveMember(member.id, member.full_name)}
                                            className="ml-2 p-1 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50"
                                            title="Hapus dari KK"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    )}
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
};

export default FamilyCardDetailPage;
