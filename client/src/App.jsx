import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'

import CitizenListPage from './features/citizens/CitizenListPage'
import CitizenFormPage from './features/citizens/CitizenFormPage'
import CitizenDetailPage from './features/citizens/CitizenDetailPage'

import FamilyCardListPage from './features/family-cards/FamilyCardListPage'
import FamilyCardFormPage from './features/family-cards/FamilyCardFormPage'
import FamilyCardDetailPage from './features/family-cards/FamilyCardDetailPage'

import BirthListPage from './features/births/BirthListPage'
import BirthRegisterPage from './features/births/BirthRegisterPage'

import DeathListPage from './features/deaths/DeathListPage'
import DeathRegisterPage from './features/deaths/DeathRegisterPage'

import MigrationListPage from './features/migrations/MigrationListPage'
import MigrationCreatePage from './features/migrations/MigrationCreatePage'

import LetterListPage from './features/letters/LetterListPage'
import LetterCreatePage from './features/letters/LetterCreatePage'

import AuditLogPage from './features/audit/AuditLogPage'

import UserListPage from './features/users/UserListPage'
import UserFormPage from './features/users/UserFormPage'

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

                    {/* Citizens */}
                    <Route path="/citizens" element={<CitizenListPage />} />
                    <Route path="/citizens/new" element={<CitizenFormPage />} />
                    <Route path="/citizens/:id" element={<CitizenDetailPage />} />
                    <Route path="/citizens/:id/edit" element={<CitizenFormPage />} />

                    {/* Family Cards */}
                    <Route path="/family-cards" element={<FamilyCardListPage />} />
                    <Route path="/family-cards/new" element={<FamilyCardFormPage />} />
                    <Route path="/family-cards/:id" element={<FamilyCardDetailPage />} />
                    <Route path="/family-cards/:id/edit" element={<FamilyCardFormPage />} />

                    <Route path="/births" element={<BirthListPage />} />
                    <Route path="/births/new" element={<BirthRegisterPage />} />

                    <Route path="/deaths" element={<DeathListPage />} />
                    <Route path="/deaths/new" element={<DeathRegisterPage />} />

                    <Route path="/migrations" element={<MigrationListPage />} />
                    <Route path="/migrations/new" element={<MigrationCreatePage />} />

                    <Route path="/letters" element={<LetterListPage />} />
                    <Route path="/letters/new" element={<LetterCreatePage />} />

                    <Route path="/audit" element={<AuditLogPage />} />

                    <Route path="/users" element={<UserListPage />} />
                    <Route path="/users/new" element={<UserFormPage />} />
                    <Route path="/users/:id/edit" element={<UserFormPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
