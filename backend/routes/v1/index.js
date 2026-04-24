const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/tasks', require('./task.routes'));
router.use('/org', require('./org.routes'));
router.use('/users', require('./user.routes'));

module.exports = router;