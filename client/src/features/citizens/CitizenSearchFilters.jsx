import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const CitizenSearchFilters = ({ onFilterChange, initialFilters }) => {
    const [filters, setFilters] = useState({
        search: initialFilters.search || '',
        gender: initialFilters.gender || '',
        religion: initialFilters.religion || '',
        blood_type: initialFilters.blood_type || '',
        ...initialFilters
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        const newFilters = { ...filters, [name]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    const clearFilters = () => {
        const reset = { search: '', gender: '', religion: '', blood_type: '' };
        setFilters(reset);
        onFilterChange(reset);
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Search */}
                <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pencarian</label>
                    <input
                        type="text"
                        name="search"
                        value={filters.search}
                        onChange={handleChange}
                        placeholder="NIK atau Nama..."
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    />
                </div>

                {/* Gender */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
                    <select
                        name="gender"
                        value={filters.gender}
                        onChange={handleChange}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                        <option value="">Semua</option>
                        <option value="L">Laki-laki</option>
                        <option value="P">Perempuan</option>
                    </select>
                </div>

                {/* Religion */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Agama</label>
                    <select
                        name="religion"
                        value={filters.religion}
                        onChange={handleChange}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                        <option value="">Semua</option>
                        <option value="Islam">Islam</option>
                        <option value="Kristen">Kristen</option>
                        <option value="Katolik">Katolik</option>
                        <option value="Hindu">Hindu</option>
                        <option value="Budha">Budha</option>
                        <option value="Konghucu">Konghucu</option>
                    </select>
                </div>

                {/* Action Buttons */}
                <div className="flex items-end">
                    <button
                        onClick={clearFilters}
                        className="text-sm text-gray-600 hover:text-gray-900 underline"
                    >
                        Reset Filter
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CitizenSearchFilters;
