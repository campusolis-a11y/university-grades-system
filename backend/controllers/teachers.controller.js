const { pool } = require('../config/database');

// Obtener todos los profesores
exports.getAllTeachers = async (req, res) => {
    try {
        const { department } = req.query;

        let query = `
      SELECT t.*, u.email
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
    `;
        const params = [];

        if (department) {
            query += ' WHERE t.department = ?';
            params.push(department);
        }

        query += ' ORDER BY t.last_name, t.first_name';

        const [teachers] = await pool.query(query, params);

        res.json({
            success: true,
            count: teachers.length,
            data: teachers
        });
    } catch (error) {
        console.error('Error al obtener profesores:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener profesores.',
            error: error.message
        });
    }
};

// Obtener un profesor por ID
exports.getTeacherById = async (req, res) => {
    try {
        const { id } = req.params;

        const [teachers] = await pool.query(
            `SELECT t.*, u.email
       FROM teachers t
       LEFT JOIN users u ON t.user_id = u.id
       WHERE t.id = ?`,
            [id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Profesor no encontrado.'
            });
        }

        res.json({
            success: true,
            data: teachers[0]
        });
    } catch (error) {
        console.error('Error al obtener profesor:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener profesor.',
            error: error.message
        });
    }
};

// Crear profesor
exports.createTeacher = async (req, res) => {
    try {
        const { teacherCode, firstName, lastName, department, title, phone, office, email, password } = req.body;

        if (!teacherCode || !firstName || !lastName) {
            return res.status(400).json({
                success: false,
                message: 'Código, nombre y apellido son requeridos.'
            });
        }

        // Verificar si el código ya existe
        const [existing] = await pool.query(
            'SELECT id FROM teachers WHERE teacher_code = ?',
            [teacherCode]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El código de profesor ya existe.'
            });
        }

        let userId = null;

        // Si se proporciona email y contraseña, crear usuario
        if (email && password) {
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash(password, 10);

            const [userResult] = await pool.query(
                'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
                [email, hashedPassword, 'profesor']
            );
            userId = userResult.insertId;
        }

        const [result] = await pool.query(
            `INSERT INTO teachers (user_id, teacher_code, first_name, last_name, department, title, phone, office)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, teacherCode, firstName, lastName, department || null, title || null, phone || null, office || null]
        );

        res.status(201).json({
            success: true,
            message: 'Profesor creado exitosamente.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error al crear profesor:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear profesor.',
            error: error.message
        });
    }
};

// Actualizar profesor
exports.updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, lastName, department, title, phone, office } = req.body;

        const [result] = await pool.query(
            `UPDATE teachers 
       SET first_name = COALESCE(?, first_name),
           last_name = COALESCE(?, last_name),
           department = COALESCE(?, department),
           title = COALESCE(?, title),
           phone = COALESCE(?, phone),
           office = COALESCE(?, office)
       WHERE id = ?`,
            [firstName, lastName, department, title, phone, office, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Profesor no encontrado.'
            });
        }

        res.json({
            success: true,
            message: 'Profesor actualizado exitosamente.'
        });
    } catch (error) {
        console.error('Error al actualizar profesor:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar profesor.',
            error: error.message
        });
    }
};

// Eliminar profesor
exports.deleteTeacher = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM teachers WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Profesor no encontrado.'
            });
        }

        res.json({
            success: true,
            message: 'Profesor eliminado exitosamente.'
        });
    } catch (error) {
        console.error('Error al eliminar profesor:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar profesor.',
            error: error.message
        });
    }
};
