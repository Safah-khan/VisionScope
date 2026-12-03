const crypto = require('node:crypto');
const surveyService = require('../services/surveyService');

exports.renderSurveyPage = async (_req, res, next) => {
  try {
    const { sections, questions } = await surveyService.getActiveSurveyStructure();
    const submissionToken = crypto.randomBytes(32).toString('hex');

    res.render('pages/survey', {
      title: 'Voluntary Research Survey — VisionScope',
      activePage: 'survey',
      sections,
      questions,
      submissionToken,
      dbError: null,
    });
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'DB_CONFIG_INVALID' || err.code === 'ER_NO_SUCH_TABLE') {
      return res.status(503).render('pages/survey', {
        title: 'Voluntary Research Survey — VisionScope',
        activePage: 'survey',
        sections: [],
        questions: [],
        submissionToken: '',
        dbError: 'The survey database is currently unavailable. Please try again later.',
      });
    }
    return next(err);
  }
};

exports.submitSurvey = async (req, res, next) => {
  try {
    const result = await surveyService.submitSurveyResponse(req.validatedSurvey);
    return res.status(201).json({
      ok: true,
      message: 'Thank you. Your anonymous research response has been recorded.',
      responseUuid: result.responseUuid,
      submittedAt: result.submittedAt,
    });
  } catch (err) {
    return next(err);
  }
};
