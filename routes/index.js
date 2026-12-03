const express = require('express');
const pageController = require('../controllers/pageController');

const router = express.Router();

router.get('/', pageController.renderHome);
router.get('/research', pageController.renderResearchOverview);
router.get('/education', pageController.renderVisionEducation);
router.get('/lifestyle', pageController.renderLifestyleAwareness);
router.get('/dashboard', pageController.renderDashboardPlaceholder);
router.get('/health', pageController.healthCheck);

module.exports = router;
