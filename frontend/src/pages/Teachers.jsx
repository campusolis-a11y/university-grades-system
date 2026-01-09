import { useState, useEffect } from 'react';
import api from '../services/api';

const Teachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTeachers();
    }, []);

    const loadTeachers = async () => {
        try {
            const response = await api.get('/teachers');
            setTeachers(response.data.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container mt-2">
                <div className="loading"><div className="spinner"></div></div>
            </div>
        );
    }

    return (
        <div className="container mt-2">
            <h1 className="card-title mb-2">Profesores</h1>

            <div className="card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Departamento</th>
                                <th>Título</th>
                                <th>Email</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teachers.map((teacher) => (
                                <tr key={teacher.id}>
                                    <td><strong>{teacher.teacher_code}</strong></td>
                                    <td>{teacher.first_name} {teacher.last_name}</td>
                                    <td>{teacher.department || 'N/A'}</td>
                                    <td className="text-secondary">{teacher.title || 'N/A'}</td>
                                    <td className="text-secondary">{teacher.email || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Teachers;
