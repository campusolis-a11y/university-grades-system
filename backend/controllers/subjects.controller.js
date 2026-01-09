const { pool } = require('../config/database');

// Obtener todas las asignaturas
exports.getAllSubjects = async (req, res) => {
    try {
        const { programId, semester } = req.query;

        let query = `
      SELECT s.*, p.name as program_name, p.code as program_code
      FROM subjects s
      LEFT JOIN programs p ON s.program_id = p.id
    `;
        const params = [];

        const conditions = [];
        if (programId) {
            conditions.push('s.program_id = ?');
            params.push(programId);
        }
        if (semester) {
            conditions.push('s.semester = ?');
            params.push(semester);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY s.semester, s.name';

        const [subjects] = await pool.query(query, params);

        res.json({
            success: true,
            count: subjects.length,
            data: subjects
        });
    } catch (error) {
        console.error('Error al obtener asignaturas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener asignaturas.',
            error: error.message
        });
    }
};

// Obtener una asignatura por ID
exports.getSubjectById = async (req, res) => {
    try {
        const { id } = req.params;

        const [subjects] = await pool.query(
            `SELECT s.*, p.name as program_name, p.code as program_code
       FROM subjects s
       LEFT JOIN programs p ON s.program_id = p.id
       WHERE s.id = ?`,
            [id]
        );

        if (subjects.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Asignatura no encontrada.'
            });
        }

        res.json({
            success: true,
            data: subjects[0]
        });
    } catch (error) {
        console.error('Error al obtener asignatura:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener asignatura.',
            error: error.message
        });
    }
};

// Crear asignatura
exports.createSubject = async (req, res) => {
    try {
        const { name, code, credits, description, semester, programId } = req.body;

        if (!name || !code || !credits) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, código y créditos son requeridos.'
            });
        }

        // Verificar si el código ya existe
        const [existing] = await pool.query(
            'SELECT id FROM subjects WHERE code = ?',
            [code]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El código de asignatura ya existe.'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO subjects (name, code, credits, description, semester, program_id) VALUES (?, ?, ?, ?, ?, ?)',
            [name, code, credits, description || null, semester || null, programId || null]
        );

        res.status(201).json({
            success: true,
            message: 'Asignatura creada exitosamente.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error al crear asignatura:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear asignatura.',
            error: error.message
        });
    }
};

// Actualizar asignatura
exports.updateSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, credits, description, semester } = req.body;

        const [result] = await pool.query(
            `UPDATE subjects 
       SET name = COALESCE(?, name),
           credits = COALESCE(?, credits),
           description = COALESCE(?, description),
           semester = COALESCE(?, semester)
       WHERE id = ?`,
            [name, credits, description, semester, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Asignatura no encontrada.'
            });
        }

        res.json({
            success: true,
            message: 'Asignatura actualizada exitosamente.'
        });
    } catch (error) {
        console.error('Error al actualizar asignatura:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar asignatura.',
            error: error.message
        });
    }
};

// Eliminar asignatura
exports.deleteSubject = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM subjects WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Asignatura no encontrada.'
            });
        }

        res.json({
            success: true,
            message: 'Asignatura eliminada exitosamente.'
        });
    } catch (error) {
        console.error('Error al eliminar asignatura:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar asignatura.',
            error: error.message
        });
    }
};
