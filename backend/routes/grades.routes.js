const express = require('express');
const router = express.Router();
const gradesController = require('../controllers/grades.controller');
const { auth, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas de calificaciones
router.get('/', gradesController.getAllGrades);
router.get('/student/:id', gradesController.getStudentGrades);
router.get('/reports/student/:id', gradesController.getStudentReport);
router.get('/reports/subject/:id', gradesController.getSubjectStats);

// Solo profesores y admin pueden crear/actualizar calificaciones
router.post('/', authorize('admin', 'profesor'), gradesController.upsertGrade);
router.put('/:id', authorize('admin', 'profesor'), gradesController.updateGrade);
router.delete('/:id', authorize('admin'), gradesController.deleteGrade);

module.exports = router;
