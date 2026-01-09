-- Datos iniciales para el Sistema Gestor de Notas - Universidad
USE university_grades;

-- Usuario administrador por defecto
-- Contraseña: admin123 (será hasheada en la aplicación)
INSERT INTO users (email, password, role) VALUES
('admin@universidad.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'admin');

-- Programas académicos
INSERT INTO programs (name, code, description, duration_semesters) VALUES
('Ingeniería de Sistemas', 'IS', 'Programa de Ingeniería de Sistemas y Computación', 10),
('Administración de Empresas', 'AE', 'Programa de Administración de Empresas', 10),
('Derecho', 'DER', 'Programa de Derecho', 10),
('Medicina', 'MED', 'Programa de Medicina', 12),
('Contabilidad', 'CONT', 'Programa de Contabilidad', 10);

-- Períodos académicos
INSERT INTO academic_periods (name, year, semester, start_date, end_date, is_active) VALUES
('2026-1', 2026, 1, '2026-03-01', '2026-07-31', TRUE),
('2025-2', 2025, 2, '2025-08-01', '2025-12-31', FALSE);

-- Usuarios profesores
INSERT INTO users (email, password, role) VALUES
('jperez@universidad.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'profesor'),
('mgarcia@universidad.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'profesor'),
('lrodriguez@universidad.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'profesor');

-- Profesores
INSERT INTO teachers (user_id, teacher_code, first_name, last_name, department, title, phone, office) VALUES
(2, 'PROF001', 'Juan', 'Pérez', 'Ciencias de la Computación', 'PhD en Informática', '555-0101', 'A-301'),
(3, 'PROF002', 'María', 'García', 'Matemáticas', 'Magíster en Matemáticas', '555-0102', 'B-205'),
(4, 'PROF003', 'Luis', 'Rodríguez', 'Administración', 'MBA', '555-0103', 'C-104');

-- Usuarios estudiantes
INSERT INTO users (email, password, role) VALUES
('alopez@estudiante.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'estudiante'),
('cmartinez@estudiante.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'estudiante'),
('dsilva@estudiante.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'estudiante'),
('eramirez@estudiante.edu', '$2a$10$rOzJqKVZ5kN5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5h5', 'estudiante');

-- Estudiantes
INSERT INTO students (user_id, student_code, first_name, last_name, program_id, current_semester, enrollment_year, phone, address) VALUES
(5, '2024001', 'Ana', 'López', 1, 3, 2024, '555-1001', 'Av. Universitaria 123'),
(6, '2024002', 'Carlos', 'Martínez', 1, 3, 2024, '555-1002', 'Jr. Los Estudiantes 456'),
(7, '2024003', 'Diana', 'Silva', 2, 2, 2024, '555-1003', 'Calle Principal 789'),
(8, '2023001', 'Eduardo', 'Ramírez', 1, 5, 2023, '555-1004', 'Av. Central 321');

-- Asignaturas de Ingeniería de Sistemas
INSERT INTO subjects (name, code, credits, description, semester, program_id) VALUES
('Cálculo I', 'MAT101', 4, 'Fundamentos de cálculo diferencial e integral', 1, 1),
('Programación I', 'IS101', 4, 'Introducción a la programación con Python', 1, 1),
('Álgebra Lineal', 'MAT102', 3, 'Matrices, vectores y transformaciones lineales', 2, 1),
('Programación II', 'IS102', 4, 'Programación orientada a objetos', 2, 1),
('Estructura de Datos', 'IS201', 4, 'Listas, árboles, grafos y algoritmos', 3, 1),
('Base de Datos I', 'IS202', 4, 'Diseño y modelado de bases de datos relacionales', 3, 1),
('Desarrollo Web', 'IS301', 3, 'Tecnologías web modernas', 5, 1);

-- Asignaturas de Administración
INSERT INTO subjects (name, code, credits, description, semester, program_id) VALUES
('Contabilidad General', 'CONT101', 3, 'Principios básicos de contabilidad', 1, 2),
('Microeconomía', 'ECO101', 3, 'Fundamentos de microeconomía', 1, 2),
('Marketing', 'ADM201', 3, 'Estrategias de marketing empresarial', 2, 2);

-- Inscripciones para el período actual (2026-1)
INSERT INTO enrollments (student_id, subject_id, teacher_id, academic_period_id, status) VALUES
-- Ana López (semestre 3)
(1, 5, 1, 1, 'active'),  -- Estructura de Datos
(1, 6, 1, 1, 'active'),  -- Base de Datos I
-- Carlos Martínez (semestre 3)
(2, 5, 1, 1, 'active'),  -- Estructura de Datos
(2, 6, 1, 1, 'active'),  -- Base de Datos I
-- Diana Silva (semestre 2 - Administración)
(3, 10, 3, 1, 'active'), -- Marketing
-- Eduardo Ramírez (semestre 5)
(4, 7, 1, 1, 'active');  -- Desarrollo Web

-- Calificaciones de ejemplo
INSERT INTO grades (enrollment_id, parcial_1, parcial_2, trabajos, examen_final, participacion, final_grade, status) VALUES
-- Ana López - Estructura de Datos (excelente estudiante)
(1, 18.0, 17.5, 19.0, 18.0, 20.0, 18.2, 'completed'),
-- Ana López - Base de Datos I (en progreso)
(2, 16.0, 15.5, 17.0, NULL, 18.0, NULL, 'in_progress'),
-- Carlos Martínez - Estructura de Datos (estudiante promedio)
(3, 14.0, 13.5, 15.0, 14.0, 16.0, 14.2, 'completed'),
-- Carlos Martínez - Base de Datos I (en progreso)
(4, 12.0, NULL, 13.0, NULL, 14.0, NULL, 'in_progress'),
-- Eduardo Ramírez - Desarrollo Web (en progreso)
(6, 15.0, 16.0, NULL, NULL, 17.0, NULL, 'in_progress');

-- Nota: Las contraseñas hasheadas son solo ejemplos
-- En la aplicación real, se generarán con bcrypt
-- Contraseña por defecto para todos: admin123
