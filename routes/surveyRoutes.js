const express = require('express');
const surveyController = require('../controllers/surveyController');
const { validateSurveyPayload } = require('../middleware/surveyValidation');

const router = express.Router();

router.get('/survey', surveyController.renderSurveyPage);
router.post('/api/survey/submit', validateSurveyPayload, surveyController.submitSurvey);

module.exports = router;
