import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Check } from 'lucide-react';
import citizenService from '../../services/citizenService';

const CitizenSelect = ({ label, value, onChange, error, placeholder = "Cari nama atau NIK...", filters = {} }) => {
    const [search, setSearch] = useState('');
    const [options, setOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedCitizen, setSelectedCitizen] = useState(null);
    const wrapperRef = useRef(null);

    // Fetch initial selected citizen if value is present
    useEffect(() => {
        const fetchSelected = async () => {
            if (value && !selectedCitizen) {
                try {
                    const citizen = await citizenService.getCitizen(value);
                    setSelectedCitizen(citizen);
                    setSearch(`${citizen.full_name} (${citizen.nik})`);
                } catch (err) {
                    console.error('Error fetching citizen:', err);
                }
            }
        };
        fetchSelected();
    }, [value, selectedCitizen]);

    // Handle outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (search.length >= 2 && isOpen) {
                setIsLoading(true);
                try {
                    const results = await citizenService.getCitizens({
                        search,
                        limit: 20,
                        ...filters
                    });
                    setOptions(results.data || []);
                } catch (err) {
                    console.error("Search failed", err);
                } finally {
                    setIsLoading(false);
                }
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [search, isOpen, filters]);

    const handleSelect = (citizen) => {
        setSelectedCitizen(citizen);
        setSearch(`${citizen.full_name} (${citizen.nik})`);
        onChange(citizen.id);
        setIsOpen(false);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        setSelectedCitizen(null);
        setSearch('');
        onChange('');
        setOptions([]);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    className={`block w-full pl-10 pr-10 py-2 border rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm ${error ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder={placeholder}
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setIsOpen(true);
                        if (!e.target.value) {
                            setOptions([]);
                            // Do not clear selection immediately on type, only on clear button or new selection
                        }
                    }}
                    onFocus={() => setIsOpen(true)}
                />
                {selectedCitizen && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={handleClear}>
                        <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    </div>
                )}
            </div>
            {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}

            {isOpen && options.length > 0 && (
                <ul className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                    {isLoading && <li className="px-4 py-2 text-gray-500">Mencari...</li>}
                    {!isLoading && options.map((citizen) => (
                        <li
                            key={citizen.id}
                            className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50 text-gray-900"
                            onClick={() => handleSelect(citizen)}
                        >
                            <div className="flex flex-col">
                                <span className="font-medium">{citizen.full_name}</span>
                                <span className="text-gray-500 text-xs">{citizen.nik} - {citizen.address}</span>
                            </div>
                            {selectedCitizen?.id === citizen.id && (
                                <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-blue-600">
                                    <Check className="h-5 w-5" aria-hidden="true" />
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            {isOpen && search.length >= 2 && !isLoading && options.length === 0 && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md py-2 px-4 text-sm text-gray-500 border border-gray-200">
                    Tidak ada hasil ditemukan.
                </div>
            )}
        </div>
    );
};

export default CitizenSelect;
