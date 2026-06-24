const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', requestController.getAll);
router.put('/:id', requestController.updateStatus);

module.exports = router;
