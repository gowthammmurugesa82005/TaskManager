const { PrismaClient } = require('@prisma/client');
const prisma = require('../config/database');

const createUser = (data) => {
  return prisma.user.create({ data });
};

const findUserByEmail = (email) => {
  return prisma.user.findUnique({ where: { email } });
};

const createOrganization = (data) => {
  return prisma.organization.create({ data });
};

module.exports = {
  createUser,
  findUserByEmail,
  createOrganization,
};