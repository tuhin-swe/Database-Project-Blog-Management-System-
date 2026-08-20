const pool = require('../config/db');

async function createUser({ firstname, lastname, email, password }) {
  const [result] = await pool.query(
    'INSERT INTO users (firstname, lastname, email, password) VALUES (?, ?, ?, ?)',
    [firstname, lastname, email, password]
  );
  return result.insertId;
}

async function findByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
}

async function getAllUsers() {
  const [rows] = await pool.query(
    'SELECT id, firstname, lastname, email, isActive, role, createAt FROM users ORDER BY id'
  );
  return rows;
}

async function updateIsActive(id, isActive) {
  await pool.query('UPDATE users SET isActive = ? WHERE id = ?', [isActive, id]);
}

async function deleteUser(id) {
  await pool.query('DELETE FROM users WHERE id = ?', [id]);
}

module.exports = {
  createUser,
  findByEmail,
  findById,
  getAllUsers,
  updateIsActive,
  deleteUser,
};
