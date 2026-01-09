const { pool } = require('../config/database');

// Función auxiliar para calcular nota final
const calculateFinalGrade = (parcial1, parcial2, trabajos, examenFinal, participacion) => {
    // Parciales: 30% (15% cada uno)
    // Trabajos: 20%
    // Examen Final: 40%
    // Participación: 10%

    let total = 0;
    let weight = 0;

    if (parcial1 !== null && parcial1 !== undefined) {
        total += parseFloat(parcial1) * 0.15;
        weight += 0.15;
    }
    if (parcial2 !== null && parcial2 !== undefined) {
        total += parseFloat(parcial2) * 0.15;
        weight += 0.15;
    }
    if (trabajos !== null && trabajos !== undefined) {
        total += parseFloat(trabajos) * 0.20;
        weight += 0.20;
    }
    if (examenFinal !== null && examenFinal !== undefined) {
        total += parseFloat(examenFinal) * 0.40;
        weight += 0.40;
    }
    if (participacion !== null && participacion !== undefined) {
        total += parseFloat(participacion) * 0.10;
        weight += 0.10;
    }

    // Si no se han ingresado todas las notas, retornar null
    if (weight < 1.0) {
        return null;
    }

    return parseFloat(total.toFixed(2));
};

// Obtener todas las calificaciones
exports.getAllGrades = async (req, res) => {
    try {
        const { studentId, subjectId, academicPeriodId, status } = req.query;

        let query = `
      SELECT g.*, 
             e.student_id, e.subject_id, e.academic_period_id,
             s.first_name as student_first_name, s.last_name as student_last_name, s.student_code,
             sub.name as subject_name, sub.code as subject_code, sub.credits,
             ap.name as period_name, ap.year, ap.semester
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.id
      JOIN students s ON e.student_id = s.id
      JOIN subjects sub ON e.subject_id = sub.id
      JOIN academic_periods ap ON e.academic_period_id = ap.id
    `;
        const params = [];
        const conditions = [];

        if (studentId) {
            conditions.push('e.student_id = ?');
            params.push(studentId);
        }
        if (subjectId) {
            conditions.push('e.subject_id = ?');
            params.push(subjectId);
        }
        if (academicPeriodId) {
            conditions.push('e.academic_period_id = ?');
            params.push(academicPeriodId);
        }
        if (status) {
            conditions.push('g.status = ?');
            params.push(status);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY ap.year DESC, ap.semester DESC, s.last_name, sub.name';

        const [grades] = await pool.query(query, params);

        res.json({
            success: true,
            count: grades.length,
            data: grades
        });
    } catch (error) {
        console.error('Error al obtener calificaciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener calificaciones.',
            error: error.message
        });
    }
};

// Obtener calificaciones de un estudiante
exports.getStudentGrades = async (req, res) => {
    try {
        const { id } = req.params;
        const { academicPeriodId } = req.query;

        let query = `
      SELECT g.*, 
             e.id as enrollment_id,
             sub.name as subject_name, sub.code as subject_code, sub.credits,
             ap.name as period_name, ap.year, ap.semester,
             t.first_name as teacher_first_name, t.last_name as teacher_last_name
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.id
      JOIN subjects sub ON e.subject_id = sub.id
      JOIN academic_periods ap ON e.academic_period_id = ap.id
      LEFT JOIN teachers t ON e.teacher_id = t.id
      WHERE e.student_id = ?
    `;
        const params = [id];

        if (academicPeriodId) {
            query += ' AND e.academic_period_id = ?';
            params.push(academicPeriodId);
        }

        query += ' ORDER BY ap.year DESC, ap.semester DESC, sub.name';

        const [grades] = await pool.query(query, params);

        res.json({
            success: true,
            count: grades.length,
            data: grades
        });
    } catch (error) {
        console.error('Error al obtener calificaciones del estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener calificaciones del estudiante.',
            error: error.message
        });
    }
};

// Crear o actualizar calificación
exports.upsertGrade = async (req, res) => {
    try {
        const { enrollmentId, parcial1, parcial2, trabajos, examenFinal, participacion, comments } = req.body;

        if (!enrollmentId) {
            return res.status(400).json({
                success: false,
                message: 'ID de inscripción es requerido.'
            });
        }

        // Calcular nota final
        const finalGrade = calculateFinalGrade(parcial1, parcial2, trabajos, examenFinal, participacion);

        // Determinar estado
        let status = 'in_progress';
        if (finalGrade !== null) {
            status = finalGrade >= 11 ? 'completed' : 'failed';
        }

        // Verificar si ya existe una calificación para esta inscripción
        const [existing] = await pool.query(
            'SELECT id FROM grades WHERE enrollment_id = ?',
            [enrollmentId]
        );

        let result;
        if (existing.length > 0) {
            // Actualizar
            [result] = await pool.query(
                `UPDATE grades 
         SET parcial_1 = ?, parcial_2 = ?, trabajos = ?, examen_final = ?, participacion = ?,
             final_grade = ?, status = ?, comments = ?
         WHERE enrollment_id = ?`,
                [parcial1, parcial2, trabajos, examenFinal, participacion, finalGrade, status, comments, enrollmentId]
            );

            res.json({
                success: true,
                message: 'Calificación actualizada exitosamente.',
                data: { id: existing[0].id, finalGrade, status }
            });
        } else {
            // Crear
            [result] = await pool.query(
                `INSERT INTO grades (enrollment_id, parcial_1, parcial_2, trabajos, examen_final, participacion, final_grade, status, comments)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [enrollmentId, parcial1, parcial2, trabajos, examenFinal, participacion, finalGrade, status, comments]
            );

            res.status(201).json({
                success: true,
                message: 'Calificación creada exitosamente.',
                data: { id: result.insertId, finalGrade, status }
            });
        }
    } catch (error) {
        console.error('Error al guardar calificación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al guardar calificación.',
            error: error.message
        });
    }
};

// Actualizar calificación existente
exports.updateGrade = async (req, res) => {
    try {
        const { id } = req.params;
        const { parcial1, parcial2, trabajos, examenFinal, participacion, comments } = req.body;

        // Obtener calificación actual
        const [current] = await pool.query('SELECT * FROM grades WHERE id = ?', [id]);

        if (current.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Calificación no encontrada.'
            });
        }

        const grade = current[0];

        // Usar valores actuales si no se proporcionan nuevos
        const newParcial1 = parcial1 !== undefined ? parcial1 : grade.parcial_1;
        const newParcial2 = parcial2 !== undefined ? parcial2 : grade.parcial_2;
        const newTrabajos = trabajos !== undefined ? trabajos : grade.trabajos;
        const newExamenFinal = examenFinal !== undefined ? examenFinal : grade.examen_final;
        const newParticipacion = participacion !== undefined ? participacion : grade.participacion;

        // Calcular nueva nota final
        const finalGrade = calculateFinalGrade(newParcial1, newParcial2, newTrabajos, newExamenFinal, newParticipacion);

        // Determinar estado
        let status = 'in_progress';
        if (finalGrade !== null) {
            status = finalGrade >= 11 ? 'completed' : 'failed';
        }

        const [result] = await pool.query(
            `UPDATE grades 
       SET parcial_1 = ?, parcial_2 = ?, trabajos = ?, examen_final = ?, participacion = ?,
           final_grade = ?, status = ?, comments = COALESCE(?, comments)
       WHERE id = ?`,
            [newParcial1, newParcial2, newTrabajos, newExamenFinal, newParticipacion, finalGrade, status, comments, id]
        );

        res.json({
            success: true,
            message: 'Calificación actualizada exitosamente.',
            data: { finalGrade, status }
        });
    } catch (error) {
        console.error('Error al actualizar calificación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar calificación.',
            error: error.message
        });
    }
};

// Eliminar calificación
exports.deleteGrade = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM grades WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Calificación no encontrada.'
            });
        }

        res.json({
            success: true,
            message: 'Calificación eliminada exitosamente.'
        });
    } catch (error) {
        console.error('Error al eliminar calificación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar calificación.',
            error: error.message
        });
    }
};

// Reporte completo de un estudiante con GPA
exports.getStudentReport = async (req, res) => {
    try {
        const { id } = req.params;

        // Obtener información del estudiante
        const [students] = await pool.query(
            `SELECT s.*, p.name as program_name, p.code as program_code, u.email
       FROM students s
       LEFT JOIN programs p ON s.program_id = p.id
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`,
            [id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Estudiante no encontrado.'
            });
        }

        const student = students[0];

        // Obtener todas las calificaciones completadas
        const [grades] = await pool.query(
            `SELECT g.*, 
              sub.name as subject_name, sub.code as subject_code, sub.credits,
              ap.name as period_name, ap.year, ap.semester
       FROM grades g
       JOIN enrollments e ON g.enrollment_id = e.id
       JOIN subjects sub ON e.subject_id = sub.id
       JOIN academic_periods ap ON e.academic_period_id = ap.id
       WHERE e.student_id = ? AND g.final_grade IS NOT NULL
       ORDER BY ap.year DESC, ap.semester DESC, sub.name`,
            [id]
        );

        // Calcular GPA general
        let totalPoints = 0;
        let totalCredits = 0;
        let completedCourses = 0;
        let failedCourses = 0;

        grades.forEach(grade => {
            if (grade.status === 'completed' || grade.status === 'failed') {
                totalPoints += parseFloat(grade.final_grade) * parseInt(grade.credits);
                totalCredits += parseInt(grade.credits);
                completedCourses++;
                if (grade.status === 'failed') {
                    failedCourses++;
                }
            }
        });

        const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;

        // Agrupar por período académico
        const gradesByPeriod = {};
        grades.forEach(grade => {
            const periodKey = `${grade.year}-${grade.semester}`;
            if (!gradesByPeriod[periodKey]) {
                gradesByPeriod[periodKey] = {
                    period: grade.period_name,
                    year: grade.year,
                    semester: grade.semester,
                    grades: [],
                    periodGPA: 0,
                    periodCredits: 0
                };
            }
            gradesByPeriod[periodKey].grades.push(grade);
        });

        // Calcular GPA por período
        Object.keys(gradesByPeriod).forEach(periodKey => {
            const period = gradesByPeriod[periodKey];
            let periodPoints = 0;
            let periodCredits = 0;

            period.grades.forEach(grade => {
                periodPoints += parseFloat(grade.final_grade) * parseInt(grade.credits);
                periodCredits += parseInt(grade.credits);
            });

            period.periodGPA = periodCredits > 0 ? (periodPoints / periodCredits).toFixed(2) : 0;
            period.periodCredits = periodCredits;
        });

        res.json({
            success: true,
            data: {
                student,
                summary: {
                    gpa: parseFloat(gpa),
                    totalCredits,
                    completedCourses,
                    failedCourses,
                    approvalRate: completedCourses > 0 ? (((completedCourses - failedCourses) / completedCourses) * 100).toFixed(1) : 0
                },
                gradesByPeriod
            }
        });
    } catch (error) {
        console.error('Error al generar reporte:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte.',
            error: error.message
        });
    }
};

// Estadísticas de una asignatura
exports.getSubjectStats = async (req, res) => {
    try {
        const { id } = req.params;
        const { academicPeriodId } = req.query;

        let query = `
      SELECT g.final_grade, g.status,
             s.first_name, s.last_name, s.student_code
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.id
      JOIN students s ON e.student_id = s.id
      WHERE e.subject_id = ? AND g.final_grade IS NOT NULL
    `;
        const params = [id];

        if (academicPeriodId) {
            query += ' AND e.academic_period_id = ?';
            params.push(academicPeriodId);
        }

        const [grades] = await pool.query(query, params);

        if (grades.length === 0) {
            return res.json({
                success: true,
                data: {
                    totalStudents: 0,
                    average: 0,
                    passed: 0,
                    failed: 0,
                    passRate: 0
                }
            });
        }

        // Calcular estadísticas
        let total = 0;
        let passed = 0;
        let failed = 0;

        grades.forEach(grade => {
            total += parseFloat(grade.final_grade);
            if (grade.status === 'completed') {
                passed++;
            } else if (grade.status === 'failed') {
                failed++;
            }
        });

        const average = (total / grades.length).toFixed(2);
        const passRate = grades.length > 0 ? ((passed / grades.length) * 100).toFixed(1) : 0;

        res.json({
            success: true,
            data: {
                totalStudents: grades.length,
                average: parseFloat(average),
                passed,
                failed,
                passRate: parseFloat(passRate),
                students: grades
            }
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas.',
            error: error.message
        });
    }
};
