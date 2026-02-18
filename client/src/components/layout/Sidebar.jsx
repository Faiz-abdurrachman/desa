import { useState } from 'react'
import { NavLink, useLocation, Link } from 'react-router-dom'
import {
    Home, Users, FileText, Activity, Settings,
    LogOut, Menu, X, Baby, HeartPulse, Truck,
    ChevronRight
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import clsx from 'clsx'

export default function Sidebar({ isOpen, setIsOpen }) {
    const location = useLocation()
    const { user, logout } = useAuthStore()

    const navigation = [
        { name: 'Dashboard', href: '/', icon: Home, roles: ['admin', 'staff', 'kepala_desa'] },
        { name: 'Kependudukan', href: '/citizens', icon: Users, roles: ['admin', 'staff', 'kepala_desa'] },
        { name: 'Kelahiran', href: '/births', icon: Baby, roles: ['admin', 'staff', 'kepala_desa'] },
        { name: 'Kematian', href: '/deaths', icon: HeartPulse, roles: ['admin', 'staff', 'kepala_desa'] },
        { name: 'Mutasi', href: '/migrations', icon: Truck, roles: ['admin', 'staff', 'kepala_desa'] },
        { name: 'Layanan Surat', href: '/letters', icon: FileText, roles: ['admin', 'staff', 'kepala_desa'] },
        { name: 'Audit Log', href: '/audit', icon: Activity, roles: ['admin'] },
        { name: 'Pengguna', href: '/users', icon: Settings, roles: ['admin'] },
    ]

    const filteredNav = navigation.filter(item => item.roles.includes(user?.role))

    return (
        <>
            {/* Mobile backdrop */}
            <div
                className={clsx(
                    "fixed inset-0 z-20 bg-gray-900/50 lg:hidden transition-opacity backdrop-blur-sm",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsOpen(false)}
            />

            {/* Sidebar component */}
            <div
                className={clsx(
                    "fixed inset-y-0 left-0 z-30 w-72 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 shadow-2xl flex flex-col",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Brand Logo */}
                <div className="flex h-20 items-center justify-between px-6 bg-slate-950/50">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary-600 p-2 rounded-lg shadow-lg shadow-primary-500/30">
                            <Home className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">SiDesa</span>
                            <p className="text-[10px] text-gray-400 tracking-wider uppercase">Sistem Informasi Desa</p>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
                    <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Menu Utama</p>
                    {filteredNav.map((item) => {
                        const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href))
                        return (
                            <NavLink
                                key={item.name}
                                to={item.href}
                                className={clsx(
                                    "group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ease-in-out relative overflow-hidden",
                                    isActive
                                        ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20"
                                        : "text-gray-400 hover:bg-slate-800 hover:text-white"
                                )}
                            >
                                <item.icon
                                    size={20}
                                    className={clsx(
                                        "mr-3 transition-colors duration-200",
                                        isActive ? "text-white" : "text-gray-400 group-hover:text-white"
                                    )}
                                />
                                {item.name}
                                {isActive && (
                                    <div className="absolute right-0 h-6 w-1 bg-white/20 rounded-l-full" />
                                )}
                            </NavLink>
                        )
                    })}
                </nav>

                {/* User Profile */}
                <div className="p-4 border-t border-slate-800 bg-slate-950/30">
                    <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group relative">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow-md border-2 border-slate-700">
                            {user?.username?.substring(0, 2).toUpperCase() || 'US'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate group-hover:text-primary-400 transition-colors">
                                {user?.full_name || 'User'}
                            </p>
                            <p className="text-xs text-gray-500 truncate capitalize flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                {user?.role?.replace('_', ' ') || 'Guest'}
                            </p>
                        </div>
                        <button
                            onClick={logout}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                            title="Keluar"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
