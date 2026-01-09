const express = require('express');
const router = express.Router();
const subjectsController = require('../controllers/subjects.controller');
const { auth, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas de asignaturas
router.get('/', subjectsController.getAllSubjects);
router.get('/:id', subjectsController.getSubjectById);

// Solo admin y profesores pueden crear/actualizar/eliminar
router.post('/', authorize('admin', 'profesor'), subjectsController.createSubject);
router.put('/:id', authorize('admin', 'profesor'), subjectsController.updateSubject);
router.delete('/:id', authorize('admin'), subjectsController.deleteSubject);

module.exports = router;
