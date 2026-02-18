import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'

// Placeholder for future implementation
const UnderConstruction = ({ title }) => (
    <div className="flex flex-col items-center justify-center h-96 text-gray-500">
        <h2 className="text-2xl font-bold mb-2">{title}</h2>
        <p>Halaman ini sedang dalam tahap pengembangan.</p>
    </div>
)

function App() {
    return (
        <BrowserRouter>
            <Toaster position="top-right" />
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/citizens" element={<UnderConstruction title="Data Kependudukan" />} />
                    <Route path="/births" element={<UnderConstruction title="Data Kelahiran" />} />
                    <Route path="/deaths" element={<UnderConstruction title="Data Kematian" />} />
                    <Route path="/migrations" element={<UnderConstruction title="Data Mutasi Penduduk" />} />
                    <Route path="/letters" element={<UnderConstruction title="Layanan Surat" />} />
                    <Route path="/audit" element={<UnderConstruction title="Audit Log" />} />
                    <Route path="/users" element={<UnderConstruction title="Manajemen Pengguna" />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
