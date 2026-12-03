class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

function notFoundHandler(req, res, next) {
  if (req.path.startsWith('/api/') || req.headers.accept?.includes('application/json')) {
    return res.status(404).json({ error: 'Resource not found', path: req.originalUrl });
  }
  return res.status(404).render('pages/error', {
    title: 'Page Not Found',
    statusCode: 404,
    message: 'The requested page could not be found.',
    activePage: '',
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isDev = process.env.NODE_ENV === 'development';
  const safeMessage = err.isOperational || isDev
    ? err.message
    : 'An unexpected server error occurred.';

  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${err.message}`);
  }

  if (req.path.startsWith('/api/') || req.headers.accept?.includes('application/json')) {
    return res.status(statusCode).json({
      error: safeMessage,
      statusCode,
    });
  }

  return res.status(statusCode).render('pages/error', {
    title: `Error ${statusCode}`,
    statusCode,
    message: safeMessage,
    activePage: '',
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
