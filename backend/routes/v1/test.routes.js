const express = require('express');
const router = express.Router();

const authenticate = require('../../middleware/authenticate');
const tenantContext = require('../../middleware/tenantContext');
const authorize = require('../../middleware/authorize');

router.get(
  '/protected',
  authenticate,
  tenantContext,
  authorize('ADMIN'),
  (req, res) => {
    res.json({
      message: 'You are authorized',
      user: req.user,
      organizationId: req.organizationId,
    });
  }
);

module.exports = router;