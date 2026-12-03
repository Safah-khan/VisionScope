const { getHealthStatus } = require('../services/healthService');

exports.renderHome = (_req, res) => {
  res.render('pages/home', {
    title: 'VisionScope — Vision Health Awareness & Research Analytics',
    activePage: 'home',
  });
};

exports.renderResearchOverview = (_req, res) => {
  res.render('pages/research-overview', {
    title: 'Research Overview — VisionScope',
    activePage: 'research',
  });
};

exports.renderVisionEducation = (_req, res) => {
  res.render('pages/vision-education', {
    title: 'Vision Education — VisionScope',
    activePage: 'education',
  });
};

exports.renderLifestyleAwareness = (_req, res) => {
  res.render('pages/lifestyle-awareness', {
    title: 'Lifestyle Awareness — VisionScope',
    activePage: 'lifestyle',
  });
};

exports.renderSurveyIntro = (_req, res) => {
  res.render('pages/survey-intro', {
    title: 'Research Survey — VisionScope',
    activePage: 'survey',
  });
};

exports.renderDashboardPlaceholder = (_req, res) => {
  res.render('pages/dashboard-placeholder', {
    title: 'Research Dashboard — VisionScope',
    activePage: 'dashboard',
  });
};

exports.renderAdminLoginPlaceholder = (_req, res) => {
  res.render('pages/admin-login-placeholder', {
    title: 'Admin Access — VisionScope',
    activePage: 'admin',
  });
};

exports.healthCheck = async (_req, res, next) => {
  try {
    const health = await getHealthStatus();
    const httpCode = health.status === 'ok' ? 200 : 503;
    res.status(httpCode).json(health);
  } catch (err) {
    next(err);
  }
};
