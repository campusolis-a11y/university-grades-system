const express = require('express');
const router = express.Router();
const programsController = require('../controllers/programs.controller');
const { auth, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas de programas
router.get('/', programsController.getAllPrograms);
router.get('/:id', programsController.getProgramById);

// Solo admin puede crear/actualizar/eliminar
router.post('/', authorize('admin'), programsController.createProgram);
router.put('/:id', authorize('admin'), programsController.updateProgram);
router.delete('/:id', authorize('admin'), programsController.deleteProgram);

module.exports = router;
