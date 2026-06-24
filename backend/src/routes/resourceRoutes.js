const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', resourceController.getAll);
router.get('/:id', resourceController.getOne);
router.post('/', resourceController.create);
router.put('/:id', resourceController.update);
router.delete('/:id', resourceController.delete);

module.exports = router;
