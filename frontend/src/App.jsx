import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Subjects from './pages/Subjects';
import Grades from './pages/Grades';
import Reports from './pages/Reports';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />

                    <Route
                        path="/*"
                        element={
                            <ProtectedRoute>
                                <Navbar />
                                <Routes>
                                    <Route path="/" element={<Dashboard />} />
                                    <Route path="/students" element={<Students />} />
                                    <Route path="/teachers" element={<Teachers />} />
                                    <Route path="/subjects" element={<Subjects />} />
                                    <Route path="/grades" element={<Grades />} />
                                    <Route path="/reports" element={<Reports />} />
                                    <Route path="*" element={<Navigate to="/" replace />} />
                                </Routes>
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
