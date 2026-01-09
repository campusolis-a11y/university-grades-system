const { pool } = require('../config/database');

// Obtener todos los programas
exports.getAllPrograms = async (req, res) => {
    try {
        const [programs] = await pool.query(
            'SELECT * FROM programs ORDER BY name'
        );

        res.json({
            success: true,
            count: programs.length,
            data: programs
        });
    } catch (error) {
        console.error('Error al obtener programas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener programas.',
            error: error.message
        });
    }
};

// Obtener un programa por ID
exports.getProgramById = async (req, res) => {
    try {
        const { id } = req.params;

        const [programs] = await pool.query(
            'SELECT * FROM programs WHERE id = ?',
            [id]
        );

        if (programs.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Programa no encontrado.'
            });
        }

        // Obtener estadísticas del programa
        const [stats] = await pool.query(
            'SELECT COUNT(*) as student_count FROM students WHERE program_id = ?',
            [id]
        );

        const program = programs[0];
        program.student_count = stats[0].student_count;

        res.json({
            success: true,
            data: program
        });
    } catch (error) {
        console.error('Error al obtener programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener programa.',
            error: error.message
        });
    }
};

// Crear programa
exports.createProgram = async (req, res) => {
    try {
        const { name, code, description, durationSemesters } = req.body;

        if (!name || !code || !durationSemesters) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, código y duración son requeridos.'
            });
        }

        // Verificar si el código ya existe
        const [existing] = await pool.query(
            'SELECT id FROM programs WHERE code = ?',
            [code]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El código de programa ya existe.'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO programs (name, code, description, duration_semesters) VALUES (?, ?, ?, ?)',
            [name, code, description || null, durationSemesters]
        );

        res.status(201).json({
            success: true,
            message: 'Programa creado exitosamente.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error al crear programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear programa.',
            error: error.message
        });
    }
};

// Actualizar programa
exports.updateProgram = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, durationSemesters } = req.body;

        const [result] = await pool.query(
            `UPDATE programs 
       SET name = COALESCE(?, name),
           description = COALESCE(?, description),
           duration_semesters = COALESCE(?, duration_semesters)
       WHERE id = ?`,
            [name, description, durationSemesters, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Programa no encontrado.'
            });
        }

        res.json({
            success: true,
            message: 'Programa actualizado exitosamente.'
        });
    } catch (error) {
        console.error('Error al actualizar programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar programa.',
            error: error.message
        });
    }
};

// Eliminar programa
exports.deleteProgram = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM programs WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Programa no encontrado.'
            });
        }

        res.json({
            success: true,
            message: 'Programa eliminado exitosamente.'
        });
    } catch (error) {
        console.error('Error al eliminar programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar programa.',
            error: error.message
        });
    }
};
