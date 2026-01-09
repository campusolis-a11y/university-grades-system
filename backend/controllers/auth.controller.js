const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Registrar nuevo usuario
exports.register = async (req, res) => {
    try {
        const { email, password, role, firstName, lastName, ...additionalData } = req.body;

        // Validar datos requeridos
        if (!email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Email, contraseña y rol son requeridos.'
            });
        }

        // Verificar si el usuario ya existe
        const [existingUser] = await pool.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El email ya está registrado.'
            });
        }

        // Hashear contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario
        const [result] = await pool.query(
            'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
            [email, hashedPassword, role]
        );

        const userId = result.insertId;

        // Si es estudiante o profesor, crear registro adicional
        if (role === 'estudiante' && firstName && lastName) {
            const studentCode = additionalData.studentCode || `STU${Date.now()}`;
            await pool.query(
                'INSERT INTO students (user_id, student_code, first_name, last_name, program_id, enrollment_year) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, studentCode, firstName, lastName, additionalData.programId || null, new Date().getFullYear()]
            );
        } else if (role === 'profesor' && firstName && lastName) {
            const teacherCode = additionalData.teacherCode || `PROF${Date.now()}`;
            await pool.query(
                'INSERT INTO teachers (user_id, teacher_code, first_name, last_name, department, title) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, teacherCode, firstName, lastName, additionalData.department || null, additionalData.title || null]
            );
        }

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente.',
            data: { userId, email, role }
        });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar usuario.',
            error: error.message
        });
    }
};

// Iniciar sesión
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email y contraseña son requeridos.'
            });
        }

        // Buscar usuario
        const [users] = await pool.query(
            'SELECT id, email, password, role FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas.'
            });
        }

        const user = users[0];

        // Verificar contraseña
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas.'
            });
        }

        // Generar token JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.json({
            success: true,
            message: 'Inicio de sesión exitoso.',
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión.',
            error: error.message
        });
    }
};

// Obtener usuario actual
exports.getMe = async (req, res) => {
    try {
        const userId = req.user.id;

        const [users] = await pool.query(
            'SELECT id, email, role, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        const user = users[0];

        // Obtener información adicional según el rol
        if (user.role === 'estudiante') {
            const [students] = await pool.query(
                `SELECT s.*, p.name as program_name 
         FROM students s 
         LEFT JOIN programs p ON s.program_id = p.id 
         WHERE s.user_id = ?`,
                [userId]
            );
            user.profile = students[0] || null;
        } else if (user.role === 'profesor') {
            const [teachers] = await pool.query(
                'SELECT * FROM teachers WHERE user_id = ?',
                [userId]
            );
            user.profile = teachers[0] || null;
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener información del usuario.',
            error: error.message
        });
    }
};
