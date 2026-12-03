const authService = require('../services/authService');
const adminSurveyService = require('../services/adminSurveyService');

exports.renderLogin = (req, res) => {
  if (req.session && req.session.adminUser) {
    return res.redirect('/admin/survey');
  }
  return res.render('pages/admin-login', {
    title: 'Administrator Login — VisionScope',
    activePage: 'admin',
    error: null,
  });
};

exports.handleLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await authService.authenticateAdmin(username, password);
    if (!user) {
      return res.status(401).render('pages/admin-login', {
        title: 'Administrator Login — VisionScope',
        activePage: 'admin',
        error: 'Invalid username or password.',
      });
    }
    req.session.adminUser = user;
    return res.redirect('/admin/survey');
  } catch (err) {
    return next(err);
  }
};

exports.handleLogout = (req, res, next) => {
  if (!req.session) return res.redirect('/admin/login');
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('visionscope.sid');
    return res.redirect('/admin/login');
  });
};

exports.renderSurveyManagement = async (req, res, next) => {
  try {
    const [sections, questions, responseData] = await Promise.all([
      adminSurveyService.listSections(),
      adminSurveyService.listQuestions(),
      adminSurveyService.getResponseStatsAndList(req.query.page, 20),
    ]);

    res.render('admin/survey-manage', {
      title: 'Admin: Survey Management — VisionScope',
      activePage: 'admin',
      adminUser: req.session.adminUser,
      sections,
      questions,
      responseData,
      flashMessage: req.query.msg || null,
    });
  } catch (err) {
    return next(err);
  }
};

exports.renderResponseDetail = async (req, res, next) => {
  try {
    const detail = await adminSurveyService.getResponseDetail(req.params.id);
    res.render('admin/survey-response-detail', {
      title: 'Admin: Response Detail — VisionScope',
      activePage: 'admin',
      adminUser: req.session.adminUser,
      detail,
    });
  } catch (err) {
    return next(err);
  }
};

exports.createQuestion = async (req, res, next) => {
  try {
    await adminSurveyService.createQuestion({
      sectionId: req.body.section_id,
      questionCode: req.body.question_code,
      questionText: req.body.question_text,
      questionType: req.body.question_type,
      options: req.body.options,
      displayOrder: req.body.display_order,
      isRequired: req.body.is_required === '1' || req.body.is_required === 'on',
    });
    return res.redirect('/admin/survey?msg=Question+added');
  } catch (err) {
    return next(err);
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    await adminSurveyService.updateQuestion(req.params.id, {
      sectionId: req.body.section_id,
      questionText: req.body.question_text,
      questionType: req.body.question_type,
      options: req.body.options,
      displayOrder: req.body.display_order,
      isRequired: req.body.is_required === '1' || req.body.is_required === 'on',
    });
    return res.redirect('/admin/survey?msg=Question+updated');
  } catch (err) {
    return next(err);
  }
};

exports.toggleQuestion = async (req, res, next) => {
  try {
    const nextActive = req.body.is_active === '1';
    await adminSurveyService.toggleQuestionActive(req.params.id, nextActive);
    return res.redirect('/admin/survey?msg=Question+status+updated');
  } catch (err) {
    return next(err);
  }
};

exports.exportCsv = async (_req, res, next) => {
  try {
    const csv = await adminSurveyService.exportApprovedResponsesCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="visionscope_survey_approved.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
};
