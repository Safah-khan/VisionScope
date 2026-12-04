const analysisService = require('../services/analysisService');

exports.renderDashboard = (_req, res) => {
  const summary = analysisService.getDashboardSummary();
  res.render('pages/dashboard', {
    title: 'Research Analytics Dashboard — VisionScope',
    activePage: 'dashboard',
    summary,
  });
};

exports.getSummaryJson = (_req, res) => {
  const summary = analysisService.getDashboardSummary();
  res.json(summary);
};

exports.triggerAnalysis = async (req, res, next) => {
  try {
    const { datasetKey, analysisType } = req.body || {};
    const result = await analysisService.runPythonAnalysis({ datasetKey, analysisType });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
