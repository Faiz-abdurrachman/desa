import { Menu, LogOut, Bell, Search, User } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { useNavigate, useLocation } from 'react-router-dom'

export default function Header({ onMenuClick }) {
    const { logout, user } = useAuthStore()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    // Get Title from path
    const getTitle = () => {
        const path = location.pathname.split('/')[1]
        if (!path) return 'Dashboard'
        if (path === 'citizens') return 'Data Kependudukan'
        if (path === 'family-cards') return 'Kartu Keluarga'
        if (path === 'births') return 'Data Kelahiran'
        if (path === 'deaths') return 'Data Kematian'
        if (path === 'migrations') return 'Data Mutasi'
        if (path === 'letters') return 'Layanan Surat'
        if (path === 'users') return 'Manajemen Pengguna'
        if (path === 'audit') return 'Audit Log'
        return path.charAt(0).toUpperCase() + path.slice(1)
    }

    return (
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-10 px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between transition-all duration-200">
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <Menu size={20} />
                </button>

                <div className="flex flex-col">
                    <h1 className="text-xl font-bold text-gray-800 tracking-tight">{getTitle()}</h1>
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
                {/* Search Bar (Dummy) */}
                <div className="hidden md:flex items-center bg-gray-100 rounded-full px-4 py-1.5 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
                    <Search size={16} className="text-gray-400" />
                    <input
                        type="text"
                        placeholder="Cari data..."
                        className="bg-transparent border-none text-sm focus:ring-0 text-gray-600 placeholder-gray-400 w-48"
                    />
                </div>

                <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>

                {/* Notifications (Dummy) */}
                <button className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

                {/* User Menu */}
                <div className="flex items-center gap-2 pl-2">
                    <span className="text-sm font-medium text-gray-700 hidden sm:block">
                        Hi, {user?.full_name?.split(' ')[0]}
                    </span>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                        title="Keluar"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </header>
    )
}
