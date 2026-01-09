import { useState, useEffect } from 'react';
import api from '../services/api';

const Subjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSubjects();
    }, []);

    const loadSubjects = async () => {
        try {
            const response = await api.get('/subjects');
            setSubjects(response.data.data || []);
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
            <h1 className="card-title mb-2">Asignaturas</h1>

            <div className="card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Créditos</th>
                                <th>Semestre</th>
                                <th>Programa</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subjects.map((subject) => (
                                <tr key={subject.id}>
                                    <td><strong>{subject.code}</strong></td>
                                    <td>{subject.name}</td>
                                    <td><span className="badge badge-info">{subject.credits}</span></td>
                                    <td>{subject.semester || 'N/A'}</td>
                                    <td className="text-secondary">{subject.program_name || 'General'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Subjects;
