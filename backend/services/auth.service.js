const bcrypt = require('bcrypt');
const {
  createUser,
  findUserByEmail,
  createOrganization,
} = require('../repositories/auth.repository');

const {
  generateAccessToken,
  generateRefreshToken,
} = require('../utils/jwt.utils');

const register = async ({ email, password, name, organizationName }) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const org = await createOrganization({
    name: organizationName,
  });

  const user = await createUser({
    email,
    password: hashedPassword,
    name,
    role: 'ADMIN',
    organizationId: org.id,
  });

  return user;
};

const login = async ({ email, password }) => {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const payload = {
    userId: user.id,
    organizationId: user.organizationId,
    role: user.role,
  };

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

module.exports = {
  register,
  login,
};