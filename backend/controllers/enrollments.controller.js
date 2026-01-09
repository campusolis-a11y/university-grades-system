const { pool } = require('../config/database');

// Obtener todas las inscripciones
exports.getAllEnrollments = async (req, res) => {
    try {
        const { studentId, subjectId, academicPeriodId, status } = req.query;

        let query = `
      SELECT e.*, 
             s.first_name as student_first_name, s.last_name as student_last_name, s.student_code,
             sub.name as subject_name, sub.code as subject_code, sub.credits,
             t.first_name as teacher_first_name, t.last_name as teacher_last_name,
             ap.name as period_name
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN subjects sub ON e.subject_id = sub.id
      LEFT JOIN teachers t ON e.teacher_id = t.id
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
            conditions.push('e.status = ?');
            params.push(status);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY e.enrollment_date DESC';

        const [enrollments] = await pool.query(query, params);

        res.json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        console.error('Error al obtener inscripciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener inscripciones.',
            error: error.message
        });
    }
};

// Obtener inscripciones de un estudiante
exports.getStudentEnrollments = async (req, res) => {
    try {
        const { id } = req.params;

        const [enrollments] = await pool.query(
            `SELECT e.*, 
              sub.name as subject_name, sub.code as subject_code, sub.credits,
              t.first_name as teacher_first_name, t.last_name as teacher_last_name,
              ap.name as period_name, ap.year, ap.semester
       FROM enrollments e
       JOIN subjects sub ON e.subject_id = sub.id
       LEFT JOIN teachers t ON e.teacher_id = t.id
       JOIN academic_periods ap ON e.academic_period_id = ap.id
       WHERE e.student_id = ?
       ORDER BY ap.year DESC, ap.semester DESC, sub.name`,
            [id]
        );

        res.json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        console.error('Error al obtener inscripciones del estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener inscripciones del estudiante.',
            error: error.message
        });
    }
};

// Crear inscripción
exports.createEnrollment = async (req, res) => {
    try {
        const { studentId, subjectId, teacherId, academicPeriodId } = req.body;

        if (!studentId || !subjectId || !academicPeriodId) {
            return res.status(400).json({
                success: false,
                message: 'Estudiante, asignatura y período académico son requeridos.'
            });
        }

        // Verificar si ya existe la inscripción
        const [existing] = await pool.query(
            'SELECT id FROM enrollments WHERE student_id = ? AND subject_id = ? AND academic_period_id = ?',
            [studentId, subjectId, academicPeriodId]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El estudiante ya está inscrito en esta asignatura para este período.'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO enrollments (student_id, subject_id, teacher_id, academic_period_id) VALUES (?, ?, ?, ?)',
            [studentId, subjectId, teacherId || null, academicPeriodId]
        );

        res.status(201).json({
            success: true,
            message: 'Inscripción creada exitosamente.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error al crear inscripción:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear inscripción.',
            error: error.message
        });
    }
};

// Actualizar estado de inscripción
exports.updateEnrollment = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, teacherId } = req.body;

        const [result] = await pool.query(
            `UPDATE enrollments 
       SET status = COALESCE(?, status),
           teacher_id = COALESCE(?, teacher_id)
       WHERE id = ?`,
            [status, teacherId, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inscripción no encontrada.'
            });
        }

        res.json({
            success: true,
            message: 'Inscripción actualizada exitosamente.'
        });
    } catch (error) {
        console.error('Error al actualizar inscripción:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar inscripción.',
            error: error.message
        });
    }
};

// Eliminar inscripción
exports.deleteEnrollment = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM enrollments WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inscripción no encontrada.'
            });
        }

        res.json({
            success: true,
            message: 'Inscripción eliminada exitosamente.'
        });
    } catch (error) {
        console.error('Error al eliminar inscripción:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar inscripción.',
            error: error.message
        });
    }
};
