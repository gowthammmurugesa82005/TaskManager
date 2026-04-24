/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Build API"
 *               description:
 *                 type: string
 *                 example: "Create backend APIs"
 *               priority:
 *                 type: string
 *                 example: "HIGH"
 *               status:
 *                 type: string
 *                 example: "TODO"
 *     responses:
 *       201:
 *         description: Task created
 */
/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Get tasks with pagination and filters
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           example: TODO
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           example: HIGH
 *     responses:
 *       200:
 *         description: List of tasks
 */
/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Task updated
 *       403:
 *         description: Forbidden
 */
/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted
 */
const express = require('express');
const router = express.Router();

const authenticate = require('../../middleware/authenticate');
const tenantContext = require('../../middleware/tenantContext');
const taskController = require('../../controllers/task.controller');

router.use(authenticate, tenantContext);

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;