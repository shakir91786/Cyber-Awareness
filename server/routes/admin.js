const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getAllUsers, deleteUser,
  getAllQuestions, createQuestion, updateQuestion, deleteQuestion,
  getAnalytics
} = require('../controllers/userController');

const router = express.Router();
router.use(protect, adminOnly);

router.get('/users',           getAllUsers);
router.delete('/users/:id',    deleteUser);
router.get('/questions',       getAllQuestions);
router.post('/questions',      createQuestion);
router.put('/questions/:id',   updateQuestion);
router.delete('/questions/:id',deleteQuestion);
router.get('/analytics',       getAnalytics);

module.exports = router;
