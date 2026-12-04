const express = require('express');
const analysisController = require('../controllers/analysisController');
const { requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', analysisController.renderDashboard);
router.get('/api/analysis/summary', analysisController.getSummaryJson);
router.post('/api/admin/analysis/run', requireAdmin, analysisController.triggerAnalysis);

module.exports = router;
