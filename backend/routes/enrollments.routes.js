const express = require('express');
const router = express.Router();
const enrollmentsController = require('../controllers/enrollments.controller');
const { auth, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas de inscripciones
router.get('/', enrollmentsController.getAllEnrollments);
router.get('/student/:id', enrollmentsController.getStudentEnrollments);

// Admin y profesores pueden crear/actualizar, solo admin puede eliminar
router.post('/', authorize('admin', 'profesor'), enrollmentsController.createEnrollment);
router.put('/:id', authorize('admin', 'profesor'), enrollmentsController.updateEnrollment);
router.delete('/:id', authorize('admin'), enrollmentsController.deleteEnrollment);

module.exports = router;
