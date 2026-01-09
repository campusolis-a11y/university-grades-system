const express = require('express');
const router = express.Router();
const teachersController = require('../controllers/teachers.controller');
const { auth, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas de profesores
router.get('/', teachersController.getAllTeachers);
router.get('/:id', teachersController.getTeacherById);

// Solo admin puede crear/actualizar/eliminar
router.post('/', authorize('admin'), teachersController.createTeacher);
router.put('/:id', authorize('admin'), teachersController.updateTeacher);
router.delete('/:id', authorize('admin'), teachersController.deleteTeacher);

module.exports = router;
