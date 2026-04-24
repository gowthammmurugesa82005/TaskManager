const taskRepo = require('../repositories/task.repository');
const prisma = require('../config/database');

const createTask = async (data, user) => {
  const task = await taskRepo.createTask({
    ...data,
    organizationId: user.organizationId,
    createdById: user.userId,
  });

  await prisma.auditLog.create({
    data: {
      action: 'CREATE',
      entity: 'TASK',
      entityId: task.id,
      organizationId: user.organizationId,
      userId: user.userId,
      newData: task,
    },
  });

  return task;
};

const getTasks = async (user, options = {}) => {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const filters = options.filters || {};

  const where = {
    organizationId: user.organizationId,
    ...(filters.status && { status: filters.status }),
    ...(filters.priority && { priority: filters.priority }),
  };

  // 🔒 ROLE LOGIC KEPT SAFE
  if (user.role !== 'ADMIN') {
    where.createdById = user.userId;
  }

  const tasks = await taskRepo.getTasks({
    where,
    skip,
    take: limit,
  });

  const total = await taskRepo.countTasks({ where });

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

const updateTask = async (id, data, user) => {
  const task = await taskRepo.getTaskById(id);

  if (!task) throw new Error('Task not found');

  if (
    user.role !== 'ADMIN' &&
    task.createdById !== user.userId
  ) {
    throw new Error('Forbidden');
  }

  const updated = await taskRepo.updateTask(id, data);

  await prisma.auditLog.create({
    data: {
      action: 'UPDATE',
      entity: 'TASK',
      entityId: id,
      organizationId: user.organizationId,
      userId: user.userId,
      previousData: task,
      newData: updated,
    },
  });

  return updated;
};

const deleteTask = async (id, user) => {
  const task = await taskRepo.getTaskById(id);

  if (!task) throw new Error('Task not found');

  if (
    user.role !== 'ADMIN' &&
    task.createdById !== user.userId
  ) {
    throw new Error('Forbidden');
  }

  await taskRepo.deleteTask(id);

  await prisma.auditLog.create({
    data: {
      action: 'DELETE',
      entity: 'TASK',
      entityId: id,
      organizationId: user.organizationId,
      userId: user.userId,
      previousData: task,
    },
  });

  return true;
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};