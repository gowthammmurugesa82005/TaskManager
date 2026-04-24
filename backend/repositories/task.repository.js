const prisma = require('../config/database');

// ================= EXISTING FUNCTIONS (UNCHANGED) =================

const createTask = (data) => {
  return prisma.task.create({ data });
};

const getTasksByOrg = (organizationId) => {
  return prisma.task.findMany({
    where: { organizationId },
  });
};

const getTasksByUser = (userId) => {
  return prisma.task.findMany({
    where: { createdById: userId },
  });
};

const getTaskById = (id) => {
  return prisma.task.findUnique({ where: { id } });
};

const updateTask = (id, data) => {
  return prisma.task.update({
    where: { id },
    data,
  });
};

const deleteTask = (id) => {
  return prisma.task.delete({
    where: { id },
  });
};

// ================= NEW FUNCTIONS (FOR PAGINATION + FILTERING) =================

// Generic task fetch (used by service layer)
const getTasks = ({ where, skip, take }) => {
  return prisma.task.findMany({
    where,
    skip,
    take,
    orderBy: {
      createdAt: 'desc',
    },
  });
};

// Count for pagination
const countTasks = ({ where }) => {
  return prisma.task.count({
    where,
  });
};

// ================= EXPORT =================

module.exports = {
  createTask,
  getTasksByOrg,
  getTasksByUser,
  getTaskById,
  updateTask,
  deleteTask,

  // NEW EXPORTS
  getTasks,
  countTasks,
};