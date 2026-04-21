const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getLevels, getLevelQuestions, submitAnswer, completeLevel
} = require('../controllers/gameController');

const router = express.Router();
router.use(protect);

router.get('/levels',                  getLevels);
router.get('/level/:id/questions',     getLevelQuestions);
router.post('/answer',                 submitAnswer);
router.post('/level/:id/complete',     completeLevel);

module.exports = router;
