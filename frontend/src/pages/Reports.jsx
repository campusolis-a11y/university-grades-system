import { useState, useEffect } from 'react';
import api from '../services/api';

const Reports = () => {
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadStudents();
    }, []);

    const loadStudents = async () => {
        try {
            const response = await api.get('/students');
            setStudents(response.data.data || []);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const loadReport = async () => {
        if (!selectedStudent) return;

        setLoading(true);
        try {
            const response = await api.get(`/grades/reports/student/${selectedStudent}`);
            setReport(response.data.data);
        } catch (error) {
            console.error('Error:', error);
            alert('Error al cargar el reporte');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-2">
            <h1 className="card-title mb-2">Reportes Académicos</h1>

            <div className="card mb-2">
                <div className="form-group">
                    <label className="form-label">Seleccionar Estudiante</label>
                    <div className="flex gap-1">
                        <select
                            className="form-select"
                            value={selectedStudent}
                            onChange={(e) => setSelectedStudent(e.target.value)}
                            style={{ flex: 1 }}
                        >
                            <option value="">Seleccionar...</option>
                            {students.map((student) => (
                                <option key={student.id} value={student.id}>
                                    {student.student_code} - {student.first_name} {student.last_name}
                                </option>
                            ))}
                        </select>
                        <button
                            className="btn btn-primary"
                            onClick={loadReport}
                            disabled={!selectedStudent || loading}
                        >
                            {loading ? 'Cargando...' : 'Ver Reporte'}
                        </button>
                    </div>
                </div>
            </div>

            {report && (
                <>
                    <div className="card mb-2">
                        <div className="card-header">
                            <h2 className="card-title">Información del Estudiante</h2>
                        </div>
                        <div className="grid grid-2">
                            <div>
                                <p><strong>Nombre:</strong> {report.student.first_name} {report.student.last_name}</p>
                                <p><strong>Código:</strong> {report.student.student_code}</p>
                            </div>
                            <div>
                                <p><strong>Programa:</strong> {report.student.program_name || 'N/A'}</p>
                                <p><strong>Semestre Actual:</strong> {report.student.current_semester}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-4 mb-2">
                        <div className="stat-card">
                            <div className="stat-value">{report.summary.gpa}</div>
                            <div className="stat-label">GPA (Promedio Ponderado)</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{report.summary.totalCredits}</div>
                            <div className="stat-label">Créditos Aprobados</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{report.summary.completedCourses}</div>
                            <div className="stat-label">Asignaturas Cursadas</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{report.summary.approvalRate}%</div>
                            <div className="stat-label">Tasa de Aprobación</div>
                        </div>
                    </div>

                    {Object.entries(report.gradesByPeriod).map(([periodKey, period]) => (
                        <div key={periodKey} className="card mb-2">
                            <div className="card-header">
                                <h3 className="card-title">{period.period} - GPA: {period.periodGPA}</h3>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Asignatura</th>
                                            <th>Código</th>
                                            <th>Créditos</th>
                                            <th>Nota Final</th>
                                            <th>Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {period.grades.map((grade) => (
                                            <tr key={grade.id}>
                                                <td>{grade.subject_name}</td>
                                                <td>{grade.subject_code}</td>
                                                <td><span className="badge badge-info">{grade.credits}</span></td>
                                                <td><strong>{grade.final_grade}</strong></td>
                                                <td>
                                                    <span className={`badge ${grade.status === 'completed' ? 'badge-success' : 'badge-error'}`}>
                                                        {grade.status === 'completed' ? 'Aprobado' : 'Reprobado'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </>
            )}

            {!report && !loading && (
                <div className="card text-center">
                    <p className="text-secondary">Selecciona un estudiante para ver su reporte académico</p>
                </div>
            )}
        </div>
    );
};

export default Reports;
