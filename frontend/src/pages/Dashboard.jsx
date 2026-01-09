import { useState, useEffect } from 'react';
import api from '../services/api';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        totalSubjects: 0,
        totalPrograms: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const [students, teachers, subjects, programs] = await Promise.all([
                api.get('/students'),
                api.get('/teachers'),
                api.get('/subjects'),
                api.get('/programs')
            ]);

            setStats({
                totalStudents: students.data.count || 0,
                totalTeachers: teachers.data.count || 0,
                totalSubjects: subjects.data.count || 0,
                totalPrograms: programs.data.count || 0
            });
        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container mt-2">
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-2">
            <h1 className="card-title mb-2">Dashboard</h1>

            <div className="grid grid-4 mb-2">
                <div className="stat-card">
                    <div className="stat-value">{stats.totalStudents}</div>
                    <div className="stat-label">Estudiantes</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{stats.totalTeachers}</div>
                    <div className="stat-label">Profesores</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{stats.totalSubjects}</div>
                    <div className="stat-label">Asignaturas</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{stats.totalPrograms}</div>
                    <div className="stat-label">Programas</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Bienvenido al Sistema</h2>
                </div>
                <p className="text-secondary">
                    Sistema de gestión de calificaciones universitarias con escala peruana (1-20).
                    Utiliza el menú de navegación para acceder a las diferentes secciones.
                </p>
            </div>
        </div>
    );
};

export default Dashboard;
