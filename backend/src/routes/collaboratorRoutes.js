const express = require('express');
const router = express.Router();
const collaboratorController = require('../controllers/collaboratorController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', collaboratorController.getAll);
router.get('/:id', collaboratorController.getOne);
router.post('/', collaboratorController.create);
router.put('/:id', collaboratorController.update);
router.delete('/:id', collaboratorController.delete);

// Leave / Vacations management
router.get('/:id/afastamentos', collaboratorController.getAfastamentos);
router.post('/:id/afastamentos', collaboratorController.createAfastamento);
router.delete('/afastamentos/:afastamentoId', collaboratorController.deleteAfastamento);

module.exports = router;
