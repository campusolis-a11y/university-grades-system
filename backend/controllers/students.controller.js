const { pool } = require('../config/database');

// Obtener todos los estudiantes
exports.getAllStudents = async (req, res) => {
    try {
        const { programId, semester } = req.query;

        let query = `
      SELECT s.*, p.name as program_name, p.code as program_code, u.email
      FROM students s
      LEFT JOIN programs p ON s.program_id = p.id
      LEFT JOIN users u ON s.user_id = u.id
    `;
        const params = [];

        if (programId) {
            query += ' WHERE s.program_id = ?';
            params.push(programId);
        }

        if (semester) {
            query += programId ? ' AND' : ' WHERE';
            query += ' s.current_semester = ?';
            params.push(semester);
        }

        query += ' ORDER BY s.last_name, s.first_name';

        const [students] = await pool.query(query, params);

        res.json({
            success: true,
            count: students.length,
            data: students
        });
    } catch (error) {
        console.error('Error al obtener estudiantes:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estudiantes.',
            error: error.message
        });
    }
};

// Obtener un estudiante por ID
exports.getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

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

        res.json({
            success: true,
            data: students[0]
        });
    } catch (error) {
        console.error('Error al obtener estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estudiante.',
            error: error.message
        });
    }
};

// Crear estudiante
exports.createStudent = async (req, res) => {
    try {
        const { studentCode, firstName, lastName, programId, currentSemester, enrollmentYear, phone, address, email, password } = req.body;

        if (!studentCode || !firstName || !lastName) {
            return res.status(400).json({
                success: false,
                message: 'Código, nombre y apellido son requeridos.'
            });
        }

        // Verificar si el código ya existe
        const [existing] = await pool.query(
            'SELECT id FROM students WHERE student_code = ?',
            [studentCode]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El código de estudiante ya existe.'
            });
        }

        let userId = null;

        // Si se proporciona email y contraseña, crear usuario
        if (email && password) {
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash(password, 10);

            const [userResult] = await pool.query(
                'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
                [email, hashedPassword, 'estudiante']
            );
            userId = userResult.insertId;
        }

        const [result] = await pool.query(
            `INSERT INTO students (user_id, student_code, first_name, last_name, program_id, current_semester, enrollment_year, phone, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, studentCode, firstName, lastName, programId || null, currentSemester || 1, enrollmentYear || new Date().getFullYear(), phone || null, address || null]
        );

        res.status(201).json({
            success: true,
            message: 'Estudiante creado exitosamente.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error al crear estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear estudiante.',
            error: error.message
        });
    }
};

// Actualizar estudiante
exports.updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, lastName, programId, currentSemester, phone, address } = req.body;

        const [result] = await pool.query(
            `UPDATE students 
       SET first_name = COALESCE(?, first_name),
           last_name = COALESCE(?, last_name),
           program_id = COALESCE(?, program_id),
           current_semester = COALESCE(?, current_semester),
           phone = COALESCE(?, phone),
           address = COALESCE(?, address)
       WHERE id = ?`,
            [firstName, lastName, programId, currentSemester, phone, address, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Estudiante no encontrado.'
            });
        }

        res.json({
            success: true,
            message: 'Estudiante actualizado exitosamente.'
        });
    } catch (error) {
        console.error('Error al actualizar estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar estudiante.',
            error: error.message
        });
    }
};

// Eliminar estudiante
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Estudiante no encontrado.'
            });
        }

        res.json({
            success: true,
            message: 'Estudiante eliminado exitosamente.'
        });
    } catch (error) {
        console.error('Error al eliminar estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar estudiante.',
            error: error.message
        });
    }
};

// Calcular GPA de un estudiante
exports.getStudentGPA = async (req, res) => {
    try {
        const { id } = req.params;

        const [grades] = await pool.query(
            `SELECT g.final_grade, s.credits
       FROM grades g
       JOIN enrollments e ON g.enrollment_id = e.id
       JOIN subjects s ON e.subject_id = s.id
       WHERE e.student_id = ? AND g.final_grade IS NOT NULL AND g.status = 'completed'`,
            [id]
        );

        if (grades.length === 0) {
            return res.json({
                success: true,
                data: { gpa: null, totalCredits: 0, message: 'No hay calificaciones completadas.' }
            });
        }

        // Calcular promedio ponderado
        let totalPoints = 0;
        let totalCredits = 0;

        grades.forEach(grade => {
            totalPoints += parseFloat(grade.final_grade) * parseInt(grade.credits);
            totalCredits += parseInt(grade.credits);
        });

        const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;

        res.json({
            success: true,
            data: {
                gpa: parseFloat(gpa),
                totalCredits,
                completedCourses: grades.length
            }
        });
    } catch (error) {
        console.error('Error al calcular GPA:', error);
        res.status(500).json({
            success: false,
            message: 'Error al calcular GPA.',
            error: error.message
        });
    }
};
