import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
    Home, Users, FileText, Activity, Settings,
    LogOut, Menu, X, Baby, HeartPulse, Truck
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import clsx from 'clsx'

export default function Sidebar({ isOpen, setIsOpen }) {
    const location = useLocation()
    const user = useAuthStore((state) => state.user)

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
                    "fixed inset-0 z-20 bg-gray-900/50 lg:hidden transition-opacity",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsOpen(false)}
            />

            {/* Sidebar component */}
            <div
                className={clsx(
                    "fixed inset-y-0 left-0 z-30 w-64 bg-sidebar text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex h-16 items-center justify-between px-6 bg-sidebar-hover">
                    <span className="text-xl font-bold tracking-tight">SiDesa</span>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <nav className="mt-5 px-3 space-y-1">
                    {filteredNav.map((item) => {
                        const isActive = location.pathname === item.href
                        return (
                            <NavLink
                                key={item.name}
                                to={item.href}
                                className={clsx(
                                    "sidebar-link group",
                                    isActive && "active"
                                )}
                            >
                                <item.icon size={20} className={clsx("group-hover:text-white", isActive ? "text-white" : "text-gray-400")} />
                                {item.name}
                            </NavLink>
                        )
                    })}
                </nav>

                <div className="absolute bottom-0 w-full p-4 bg-sidebar-hover">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center text-sm font-bold">
                            {user?.username?.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
                            <p className="text-xs text-gray-400 truncate capitalize">{user?.role?.replace('_', ' ')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
