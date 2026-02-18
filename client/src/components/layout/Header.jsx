import { Menu, LogOut, User } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { useNavigate } from 'react-router-dom'

export default function Header({ onMenuClick }) {
    const logout = useAuthStore((state) => state.logout)
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    return (
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8">
            <button onClick={onMenuClick} className="lg:hidden text-gray-500 hover:text-gray-700">
                <Menu size={24} />
            </button>

            <div className="flex-1 px-4 lg:px-8">
                <h1 className="text-lg font-semibold text-gray-800">Sistem Informasi Desa</h1>
            </div>

            <div className="flex items-center gap-4">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600 transition-colors"
                >
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Keluar</span>
                </button>
            </div>
        </header>
    )
}
