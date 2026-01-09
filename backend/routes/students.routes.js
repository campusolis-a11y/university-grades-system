const express = require('express');
const router = express.Router();
const studentsController = require('../controllers/students.controller');
const { auth, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas de estudiantes
router.get('/', studentsController.getAllStudents);
router.get('/:id', studentsController.getStudentById);
router.get('/:id/gpa', studentsController.getStudentGPA);

// Solo admin y profesores pueden crear/actualizar/eliminar
router.post('/', authorize('admin', 'profesor'), studentsController.createStudent);
router.put('/:id', authorize('admin', 'profesor'), studentsController.updateStudent);
router.delete('/:id', authorize('admin'), studentsController.deleteStudent);

module.exports = router;
