import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans antialiased selection:bg-primary-200 selection:text-primary-900">
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                <Header onMenuClick={() => setSidebarOpen(true)} />

                <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative scroll-smooth">
                    {/* Background decoration */}
                    <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-primary-50/50 to-transparent -z-10 pointer-events-none" />

                    <div className="mx-auto max-w-7xl animate-in fade-in duration-500">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    )
}
