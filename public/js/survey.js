document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('research-survey-form');
  if (!form) return;

  const steps = Array.from(form.querySelectorAll('.survey-step'));
  const progressBar = document.getElementById('survey-progress-bar');
  const stepLabel = document.getElementById('survey-step-label');
  const stepPct = document.getElementById('survey-step-pct');
  const errorBanner = document.getElementById('survey-error-banner');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnSubmit = document.getElementById('btn-submit');
  const reviewList = document.getElementById('survey-review-list');
  const confirmation = document.getElementById('survey-confirmation');

  const guardianBox = document.getElementById('guardian-consent-box');
  const guardianMsg = document.getElementById('guardian-consent-msg');
  const guardianCheckbox = document.getElementById('guardian_consent_given');
  const consentCheckbox = document.getElementById('consent_given');
  const submissionToken = document.getElementById('submission_token')?.value || '';
  const draftKey = `visionscope_survey_${submissionToken}`;

  let currentStep = 0;

  function showError(msg) {
    errorBanner.textContent = msg;
    errorBanner.classList.remove('hidden');
    errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearError() {
    errorBanner.textContent = '';
    errorBanner.classList.add('hidden');
  }

  function getSelectedAgeGroup() {
    const checked = form.querySelector('input[name="age_group"]:checked');
    return checked ? checked.value : '';
  }

  function updateGuardianBox() {
    const age = getSelectedAgeGroup();
    if (age === 'under_13') {
      guardianBox.classList.remove('hidden');
      guardianMsg.textContent =
        'For participants under 13, a parent or legal guardian must be directly involved in completing this survey and provide explicit permission.';
    } else if (age === '13_17') {
      guardianBox.classList.remove('hidden');
      guardianMsg.textContent =
        'Participants aged 13–17 require parent or guardian consent before proceeding.';
    } else {
      guardianBox.classList.add('hidden');
      guardianCheckbox.checked = false;
    }
  }

  function collectAnswers() {
    const answers = {};
    const blocks = form.querySelectorAll('.question-block');
    blocks.forEach((block) => {
      const qId = block.dataset.questionId;
      const qType = block.dataset.questionType;
      if (qType === 'single_choice' || qType === 'scale') {
        const checked = block.querySelector(`input[name="q_${qId}"]:checked`);
        if (checked) answers[qId] = checked.value;
      } else if (qType === 'multi_choice') {
        const checked = Array.from(block.querySelectorAll(`input[name="q_${qId}"]:checked`)).map(
          (el) => el.value
        );
        if (checked.length > 0) answers[qId] = checked;
      } else {
        const input = block.querySelector(`[name="q_${qId}"]`);
        if (input && input.value.trim() !== '') {
          answers[qId] = input.value.trim();
        }
      }
    });
    return answers;
  }

  function saveDraft() {
    try {
      const payload = {
        age_group: getSelectedAgeGroup(),
        consent_given: consentCheckbox.checked,
        guardian_consent_given: guardianCheckbox.checked,
        answers: collectAnswers(),
      };
      sessionStorage.setItem(draftKey, JSON.stringify(payload));
    } catch {
      // Ignore storage errors in restricted browsers
    }
  }

  function restoreDraft() {
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.age_group) {
        const radio = form.querySelector(`input[name="age_group"][value="${data.age_group}"]`);
        if (radio) radio.checked = true;
      }
      consentCheckbox.checked = Boolean(data.consent_given);
      updateGuardianBox();
      guardianCheckbox.checked = Boolean(data.guardian_consent_given);

      if (data.answers && typeof data.answers === 'object') {
        Object.entries(data.answers).forEach(([qId, val]) => {
          const block = form.querySelector(`.question-block[data-question-id="${qId}"]`);
          if (!block) return;
          const qType = block.dataset.questionType;
          if (qType === 'single_choice' || qType === 'scale') {
            const radio = block.querySelector(`input[name="q_${qId}"][value="${CSS.escape(String(val))}"]`);
            if (radio) radio.checked = true;
          } else if (qType === 'multi_choice' && Array.isArray(val)) {
            val.forEach((v) => {
              const cb = block.querySelector(`input[name="q_${qId}"][value="${CSS.escape(String(v))}"]`);
              if (cb) cb.checked = true;
            });
          } else {
            const input = block.querySelector(`[name="q_${qId}"]`);
            if (input) input.value = val;
          }
        });
      }
    } catch {
      // Ignore malformed draft
    }
  }

  function validateStep(stepIdx) {
    clearError();
    const stepEl = steps[stepIdx];

    if (stepIdx === 1) {
      const age = getSelectedAgeGroup();
      if (!age) {
        showError('Please select your age group to continue.');
        return false;
      }
      if ((age === 'under_13' || age === '13_17') && !guardianCheckbox.checked) {
        showError('Parent or guardian consent is required for participants under 18.');
        return false;
      }
      if (!consentCheckbox.checked) {
        showError('Please confirm your voluntary participation consent to continue.');
        return false;
      }
    }

    const blocks = stepEl.querySelectorAll('.question-block');
    for (const block of blocks) {
      if (block.dataset.required !== '1') continue;
      const qId = block.dataset.questionId;
      const qType = block.dataset.questionType;
      const qText = block.dataset.questionText;

      if (qType === 'single_choice' || qType === 'scale') {
        if (!block.querySelector(`input[name="q_${qId}"]:checked`)) {
          showError(`Please answer: "${qText}"`);
          return false;
        }
      } else if (qType === 'multi_choice') {
        if (block.querySelectorAll(`input[name="q_${qId}"]:checked`).length === 0) {
          showError(`Please select at least one option for: "${qText}"`);
          return false;
        }
      } else {
        const input = block.querySelector(`[name="q_${qId}"]`);
        if (!input || input.value.trim() === '') {
          showError(`Please provide an answer for: "${qText}"`);
          return false;
        }
      }
    }

    return true;
  }

  function buildReviewSummary() {
    const answers = collectAnswers();
    const age = getSelectedAgeGroup();
    const rows = [
      { label: 'Age Group', value: age.replace('_', '–') },
      { label: 'Participant Consent', value: consentCheckbox.checked ? 'Confirmed' : 'Missing' },
    ];
    if (age === 'under_13' || age === '13_17') {
      rows.push({
        label: 'Guardian Consent',
        value: guardianCheckbox.checked ? 'Confirmed' : 'Missing',
      });
    }

    form.querySelectorAll('.question-block').forEach((block) => {
      const qId = block.dataset.questionId;
      const qText = block.dataset.questionText;
      const val = answers[qId];
      rows.push({
        label: qText,
        value: Array.isArray(val) ? val.join(', ') : (val || 'Not answered'),
      });
    });

    reviewList.innerHTML = '';
    rows.forEach((r) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'py-3 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4';
      const dt = document.createElement('dt');
      dt.className = 'text-[#475569] font-medium';
      dt.textContent = r.label;
      const dd = document.createElement('dd');
      dd.className = 'text-[#0F172A] sm:text-right';
      dd.textContent = r.value;
      wrapper.append(dt, dd);
      reviewList.appendChild(wrapper);
    });
  }

  function renderStep() {
    steps.forEach((el, idx) => {
      el.classList.toggle('hidden', idx !== currentStep);
    });

    const total = steps.length;
    const pct = Math.round(((currentStep + 1) / total) * 100);
    const title = steps[currentStep].dataset.stepTitle || '';

    stepLabel.textContent = `Step ${currentStep + 1} of ${total}: ${title}`;
    stepPct.textContent = `${pct}%`;
    progressBar.style.width = `${pct}%`;

    btnPrev.classList.toggle('hidden', currentStep === 0);
    const isLast = currentStep === total - 1;
    btnNext.classList.toggle('hidden', isLast);
    btnSubmit.classList.toggle('hidden', !isLast);

    if (isLast) {
      buildReviewSummary();
    }
  }

  form.querySelectorAll('input[name="age_group"]').forEach((el) => {
    el.addEventListener('change', () => {
      updateGuardianBox();
      saveDraft();
    });
  });

  form.addEventListener('change', saveDraft);
  form.addEventListener('input', saveDraft);

  btnPrev.addEventListener('click', () => {
    clearError();
    if (currentStep > 0) {
      currentStep -= 1;
      renderStep();
    }
  });

  btnNext.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    saveDraft();
    if (currentStep < steps.length - 1) {
      currentStep += 1;
      renderStep();
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateStep(1)) {
      currentStep = 1;
      renderStep();
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Submitting...';
    clearError();

    const payload = {
      consent_given: consentCheckbox.checked,
      guardian_consent_given: guardianCheckbox.checked,
      age_group: getSelectedAgeGroup(),
      submission_token: submissionToken,
      answers: collectAnswers(),
    };

    try {
      const resp = await fetch('/api/survey/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();

      if (!resp.ok) {
        showError(data.error || 'Unable to submit survey. Please review your answers.');
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Submit Survey';
        return;
      }

      sessionStorage.removeItem(draftKey);
      form.classList.add('hidden');
      document.getElementById('confirm-uuid').textContent = data.responseUuid;
      document.getElementById('confirm-time').textContent = new Date(data.submittedAt).toLocaleString();
      confirmation.classList.remove('hidden');
    } catch {
      showError('Network error while submitting survey. Please try again.');
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Submit Survey';
    }
  });

  restoreDraft();
  renderStep();
});
