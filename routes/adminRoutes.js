const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/admin/login', adminController.renderLogin);
router.post('/admin/login', adminController.handleLogin);
router.post('/admin/logout', requireAdmin, adminController.handleLogout);

router.get('/admin/survey', requireAdmin, adminController.renderSurveyManagement);
router.get('/admin/survey/responses/:id', requireAdmin, adminController.renderResponseDetail);
router.post('/admin/survey/questions', requireAdmin, adminController.createQuestion);
router.post('/admin/survey/questions/:id', requireAdmin, adminController.updateQuestion);
router.post('/admin/survey/questions/:id/toggle', requireAdmin, adminController.toggleQuestion);
router.get('/admin/survey/export.csv', requireAdmin, adminController.exportCsv);

module.exports = router;
