function requireAdmin(req, res, next) {
  if (req.session && req.session.adminUser) {
    return next();
  }
  if (req.path.startsWith('/api/') || req.headers.accept?.includes('application/json')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  return res.redirect('/admin/login');
}

module.exports = {
  requireAdmin,
};
