const { AppError } = require('./errorHandler');

const AGE_GROUPS = [
  'under_13',
  '13_17',
  '18_24',
  '25_34',
  '35_44',
  '45_59',
  '60_plus',
];

const ALLOWED_SUBMIT_FIELDS = new Set([
  'consent_given',
  'guardian_consent_given',
  'age_group',
  'submission_token',
  'answers',
]);

function parseBooleanFlag(val) {
  return val === true || val === 1 || val === '1' || val === 'true' || val === 'on';
}

function validateSurveyPayload(req, _res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('Invalid survey submission payload.', 400));
  }

  // Reject unexpected top-level fields
  const unexpected = Object.keys(body).filter((k) => !ALLOWED_SUBMIT_FIELDS.has(k));
  if (unexpected.length > 0) {
    return next(new AppError(`Unexpected request fields: ${unexpected.join(', ')}`, 400));
  }

  const consentGiven = parseBooleanFlag(body.consent_given);
  if (!consentGiven) {
    return next(new AppError('Voluntary participation consent is required before submitting.', 400));
  }

  const ageGroup = typeof body.age_group === 'string' ? body.age_group.trim() : '';
  if (!AGE_GROUPS.includes(ageGroup)) {
    return next(new AppError('Please select a valid age group.', 400));
  }

  const isUnder13 = ageGroup === 'under_13';
  const isUnder18 = isUnder13 || ageGroup === '13_17';
  const guardianConsentGiven = parseBooleanFlag(body.guardian_consent_given);

  if (isUnder18 && !guardianConsentGiven) {
    return next(
      new AppError(
        isUnder13
          ? 'Participants under 13 require parent/guardian involvement and explicit guardian consent.'
          : 'Participants under 18 require parent/guardian consent before participation.',
        400
      )
    );
  }

  const submissionToken = typeof body.submission_token === 'string' ? body.submission_token.trim() : '';
  if (!/^[a-f0-9]{32,64}$/i.test(submissionToken)) {
    return next(new AppError('Invalid or missing submission token. Please reload the survey page.', 400));
  }

  if (!body.answers || typeof body.answers !== 'object' || Array.isArray(body.answers)) {
    return next(new AppError('Survey answers must be provided as a valid map.', 400));
  }

  req.validatedSurvey = {
    consentGiven,
    guardianConsentGiven,
    ageGroup,
    isUnder18,
    isUnder13,
    submissionToken,
    answers: body.answers,
  };

  return next();
}

function validateAnswersAgainstQuestions(answers, activeQuestions) {
  const questionMap = new Map(activeQuestions.map((q) => [String(q.id), q]));
  const normalizedAnswers = [];

  // 1. Reject unknown or inactive question IDs
  for (const key of Object.keys(answers)) {
    if (!/^\d+$/.test(key) || !questionMap.has(key)) {
      throw new AppError(`Invalid or inactive question ID: ${key}`, 400);
    }
  }

  // 2. Validate each active question
  for (const q of activeQuestions) {
    const qIdStr = String(q.id);
    const rawVal = answers[qIdStr];
    const isEmpty =
      rawVal === undefined ||
      rawVal === null ||
      (typeof rawVal === 'string' && rawVal.trim() === '') ||
      (Array.isArray(rawVal) && rawVal.length === 0);

    if (isEmpty) {
      if (q.is_required) {
        throw new AppError(`Answer required for question: "${q.question_text}"`, 400);
      }
      continue;
    }

    const options = Array.isArray(q.options_json)
      ? q.options_json
      : typeof q.options_json === 'string'
        ? JSON.parse(q.options_json)
        : [];

    if (q.question_type === 'single_choice') {
      if (typeof rawVal !== 'string' || !options.includes(rawVal)) {
        throw new AppError(`Invalid option selected for question "${q.question_code}".`, 400);
      }
      normalizedAnswers.push({ questionId: q.id, value: rawVal });
    } else if (q.question_type === 'multi_choice') {
      const arr = Array.isArray(rawVal) ? rawVal : [rawVal];
      const uniqueArr = [...new Set(arr.map((v) => String(v)))];
      if (uniqueArr.length === 0 || uniqueArr.some((v) => !options.includes(v))) {
        throw new AppError(`Invalid multi-choice selection for question "${q.question_code}".`, 400);
      }
      normalizedAnswers.push({ questionId: q.id, value: JSON.stringify(uniqueArr) });
    } else if (q.question_type === 'numeric') {
      const num = Number(rawVal);
      if (!Number.isFinite(num) || num < 0 || num > 1000) {
        throw new AppError(`Invalid numeric value for question "${q.question_code}".`, 400);
      }
      normalizedAnswers.push({ questionId: q.id, value: String(num) });
    } else if (q.question_type === 'scale') {
      const num = Number(rawVal);
      if (!Number.isInteger(num) || num < 1 || num > 5) {
        throw new AppError(`Scale value must be an integer between 1 and 5 for "${q.question_code}".`, 400);
      }
      normalizedAnswers.push({ questionId: q.id, value: String(num) });
    } else if (q.question_type === 'text') {
      const text = String(rawVal).trim();
      if (text.length > 500) {
        throw new AppError(`Text response exceeds 500 characters for "${q.question_code}".`, 400);
      }
      normalizedAnswers.push({ questionId: q.id, value: text });
    }
  }

  return normalizedAnswers;
}

module.exports = {
  AGE_GROUPS,
  validateSurveyPayload,
  validateAnswersAgainstQuestions,
};
