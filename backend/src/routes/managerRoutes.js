const express = require('express');
const router = express.Router();
const managerController = require('../controllers/managerController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', managerController.getAll);
router.get('/:id', managerController.getOne);
router.post('/', managerController.create);
router.put('/:id', managerController.update);
router.delete('/:id', managerController.delete);

module.exports = router;
