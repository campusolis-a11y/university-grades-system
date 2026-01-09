import { useState, useEffect } from 'react';
import api from '../services/api';

const Grades = () => {
    const [grades, setGrades] = useState([]);
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        enrollmentId: '',
        parcial1: '',
        parcial2: '',
        trabajos: '',
        examenFinal: '',
        participacion: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [gradesRes, studentsRes, subjectsRes, enrollmentsRes] = await Promise.all([
                api.get('/grades'),
                api.get('/students'),
                api.get('/subjects'),
                api.get('/enrollments')
            ]);
            setGrades(gradesRes.data.data || []);
            setStudents(studentsRes.data.data || []);
            setSubjects(subjectsRes.data.data || []);
            setEnrollments(enrollmentsRes.data.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/grades', formData);
            setShowModal(false);
            setFormData({
                enrollmentId: '',
                parcial1: '',
                parcial2: '',
                trabajos: '',
                examenFinal: '',
                participacion: ''
            });
            loadData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error al registrar calificación');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            completed: 'badge-success',
            failed: 'badge-error',
            in_progress: 'badge-warning'
        };
        const labels = {
            completed: 'Aprobado',
            failed: 'Reprobado',
            in_progress: 'En Progreso'
        };
        return <span className={`badge ${badges[status]}`}>{labels[status]}</span>;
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
                <h1 className="card-title">Calificaciones</h1>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    + Registrar Calificación
                </button>
            </div>

            <div className="card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Estudiante</th>
                                <th>Asignatura</th>
                                <th>Parcial 1</th>
                                <th>Parcial 2</th>
                                <th>Trabajos</th>
                                <th>Examen Final</th>
                                <th>Participación</th>
                                <th>Nota Final</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {grades.map((grade) => (
                                <tr key={grade.id}>
                                    <td>{grade.student_first_name} {grade.student_last_name}</td>
                                    <td>{grade.subject_name}</td>
                                    <td>{grade.parcial_1 || '-'}</td>
                                    <td>{grade.parcial_2 || '-'}</td>
                                    <td>{grade.trabajos || '-'}</td>
                                    <td>{grade.examen_final || '-'}</td>
                                    <td>{grade.participacion || '-'}</td>
                                    <td><strong>{grade.final_grade || '-'}</strong></td>
                                    <td>{getStatusBadge(grade.status)}</td>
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
                            <h2 className="modal-title">Registrar Calificación</h2>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Inscripción (Estudiante - Asignatura)</label>
                                    <select
                                        className="form-select"
                                        value={formData.enrollmentId}
                                        onChange={(e) => setFormData({ ...formData, enrollmentId: e.target.value })}
                                        required
                                    >
                                        <option value="">Seleccionar...</option>
                                        {enrollments.map((enrollment) => (
                                            <option key={enrollment.id} value={enrollment.id}>
                                                {enrollment.student_first_name} {enrollment.student_last_name} - {enrollment.subject_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-2">
                                    <div className="form-group">
                                        <label className="form-label">Parcial 1 (15%)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            max="20"
                                            className="form-input"
                                            value={formData.parcial1}
                                            onChange={(e) => setFormData({ ...formData, parcial1: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Parcial 2 (15%)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            max="20"
                                            className="form-input"
                                            value={formData.parcial2}
                                            onChange={(e) => setFormData({ ...formData, parcial2: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Trabajos (20%)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            max="20"
                                            className="form-input"
                                            value={formData.trabajos}
                                            onChange={(e) => setFormData({ ...formData, trabajos: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Examen Final (40%)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            max="20"
                                            className="form-input"
                                            value={formData.examenFinal}
                                            onChange={(e) => setFormData({ ...formData, examenFinal: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Participación (10%)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            max="20"
                                            className="form-input"
                                            value={formData.participacion}
                                            onChange={(e) => setFormData({ ...formData, participacion: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="alert alert-info">
                                    Escala: 1-20 (Nota mínima aprobatoria: 11)
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Registrar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Grades;
