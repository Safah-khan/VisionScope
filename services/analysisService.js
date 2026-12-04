const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const { query } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

const execFileAsync = promisify(execFile);

const ROOT_DIR = path.resolve(__dirname, '..');
const META_DIR = path.join(ROOT_DIR, 'datasets', 'metadata');

const ALLOWED_DATASETS = new Set(['harvard_dataverse_sili']);
const ALLOWED_ANALYSES = {
  preprocess: 'python.preprocessing.clean_harvard_dataverse',
  statistics: 'python.statistics.statistical_engine',
  pilot_check: 'python.preprocessing.pilot_survey_pipeline',
};

function resolvePythonBin() {
  if (process.env.PYTHON_BIN) return process.env.PYTHON_BIN;
  const venvPython = path.join(ROOT_DIR, '.venv', 'bin', 'python');
  return fs.existsSync(venvPython) ? venvPython : 'python3';
}

function readJsonIfExists(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function getDashboardSummary() {
  const processing = readJsonIfExists(path.join(META_DIR, 'processing_harvard_dataverse.json'));
  const statistics = readJsonIfExists(path.join(META_DIR, 'statistical_results.json'));
  const pilotSurvey = readJsonIfExists(path.join(META_DIR, 'pilot_survey_status.json'));

  return {
    hasData: Boolean(processing && statistics),
    processing,
    statistics,
    pilotSurvey,
  };
}

async function runPythonAnalysis({ datasetKey, analysisType }, deps = {}) {
  if (!ALLOWED_DATASETS.has(datasetKey)) {
    throw new AppError(`Unsupported dataset identifier: ${datasetKey}`, 400);
  }
  const moduleName = ALLOWED_ANALYSES[analysisType];
  if (!moduleName) {
    throw new AppError(`Unsupported analysis type: ${analysisType}`, 400);
  }

  const executor = deps.execFileAsync || execFileAsync;
  const pythonBin = deps.pythonBin || resolvePythonBin();
  const timeoutMs = deps.timeoutMs || 30000;

  let stdout = '';
  try {
    const result = await executor(pythonBin, ['-m', moduleName], {
      cwd: ROOT_DIR,
      timeout: timeoutMs,
      env: { ...process.env, PYTHONPATH: ROOT_DIR },
    });
    stdout = result.stdout || '';
  } catch (err) {
    if (err.killed || err.signal === 'SIGTERM') {
      throw new AppError('Analysis execution timed out.', 504);
    }
    throw new AppError('Analysis execution failed.', 500);
  }

  // Validate resulting metadata JSON exists and parses cleanly
  const summary = getDashboardSummary();
  if (analysisType === 'statistics' && !summary.statistics) {
    throw new AppError('Statistical analysis output could not be validated.', 500);
  }
  if (analysisType === 'preprocess' && !summary.processing) {
    throw new AppError('Preprocessing report could not be validated.', 500);
  }

  // Record metadata run in MySQL if database is available (non-fatal if DB offline)
  const recordRun = deps.recordRun || recordAnalysisRunInDb;
  await recordRun({ datasetKey, analysisType, moduleName });

  return {
    ok: true,
    datasetKey,
    analysisType,
    outputSummary: stdout.trim().slice(0, 200),
  };
}

async function recordAnalysisRunInDb({ datasetKey, analysisType, moduleName }) {
  try {
    const dsRows = await query('SELECT id FROM datasets WHERE dataset_key = ? LIMIT 1', [datasetKey]);
    if (dsRows.length === 0) return;
    const summaryPath =
      analysisType === 'statistics'
        ? 'datasets/metadata/statistical_results.json'
        : 'datasets/metadata/processing_harvard_dataverse.json';

    await query(
      `INSERT INTO analysis_runs (dataset_id, run_name, script_path, summary_json_path, status)
       VALUES (?, ?, ?, ?, 'completed')`,
      [dsRows[0].id, `${datasetKey}:${analysisType}`, moduleName, summaryPath]
    );
  } catch {
    // Do not fail analysis response if MySQL is offline in local/test mode
  }
}

module.exports = {
  ALLOWED_DATASETS,
  ALLOWED_ANALYSES,
  getDashboardSummary,
  runPythonAnalysis,
};
