const bcrypt = require('bcryptjs');
const userModel = require('../models/user');

async function register({ firstname, lastname, email, password }) {
  const existing = await userModel.findByEmail(email);
  if (existing) {
    throw new Error('Email is already registered');
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  return userModel.createUser({ firstname, lastname, email, password: hashedPassword });
}

async function login({ email, password }) {
  const user = await userModel.findByEmail(email);
  if (!user) {
    throw new Error('Invalid email or password');
  }
  if (!user.isActive) {
    throw new Error('DEACTIVATED');
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new Error('Invalid email or password');
  }
  return user;
}

module.exports = { register, login };
