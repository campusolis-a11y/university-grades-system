import { useState, useEffect } from 'react';
import api from '../services/api';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        studentCode: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        programId: '',
        currentSemester: 1
    });
    const [programs, setPrograms] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [studentsRes, programsRes] = await Promise.all([
                api.get('/students'),
                api.get('/programs')
            ]);
            setStudents(studentsRes.data.data || []);
            setPrograms(programsRes.data.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/students', formData);
            setShowModal(false);
            setFormData({
                studentCode: '',
                firstName: '',
                lastName: '',
                email: '',
                password: '',
                programId: '',
                currentSemester: 1
            });
            loadData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error al crear estudiante');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este estudiante?')) {
            try {
                await api.delete(`/students/${id}`);
                loadData();
            } catch (error) {
                alert('Error al eliminar estudiante');
            }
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
            <div className="flex-between mb-2">
                <h1 className="card-title">Estudiantes</h1>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    + Nuevo Estudiante
                </button>
            </div>

            <div className="card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Programa</th>
                                <th>Semestre</th>
                                <th>Email</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student.id}>
                                    <td><strong>{student.student_code}</strong></td>
                                    <td>{student.first_name} {student.last_name}</td>
                                    <td>{student.program_name || 'N/A'}</td>
                                    <td><span className="badge badge-info">{student.current_semester}</span></td>
                                    <td className="text-secondary">{student.email || 'N/A'}</td>
                                    <td>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(student.id)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Nuevo Estudiante</h2>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Código</label>
                                    <input
                                        className="form-input"
                                        value={formData.studentCode}
                                        onChange={(e) => setFormData({ ...formData, studentCode: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Nombre</label>
                                    <input
                                        className="form-input"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Apellido</label>
                                    <input
                                        className="form-input"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Contraseña</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Programa</label>
                                    <select
                                        className="form-select"
                                        value={formData.programId}
                                        onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                                    >
                                        <option value="">Seleccionar...</option>
                                        {programs.map((program) => (
                                            <option key={program.id} value={program.id}>
                                                {program.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Semestre Actual</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.currentSemester}
                                        onChange={(e) => setFormData({ ...formData, currentSemester: e.target.value })}
                                        min="1"
                                        max="12"
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Crear Estudiante
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;
