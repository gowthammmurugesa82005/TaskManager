const tenantContext = (req, res, next) => {
  if (!req.user || !req.user.organizationId) {
    return res.status(403).json({ message: 'Tenant not found' });
  }

  req.organizationId = req.user.organizationId;

  next();
};

module.exports = tenantContext;