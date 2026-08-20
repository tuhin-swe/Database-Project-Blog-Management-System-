const pool = require('../config/db');

async function createBlog({ userId, blogTitle, blog, category }) {
  const [result] = await pool.query(
    'INSERT INTO blogs (userId, blogTitle, blog, category) VALUES (?, ?, ?, ?)',
    [userId, blogTitle, blog, category]
  );
  return result.insertId;
}

async function getBlogsByUser(userId) {
  const [rows] = await pool.query('SELECT * FROM blogs WHERE userId = ? ORDER BY id', [userId]);
  return rows;
}

async function getAllBlogs() {
  const [rows] = await pool.query(
    `SELECT blogs.*, users.firstname, users.lastname
     FROM blogs
     JOIN users ON blogs.userId = users.id
     ORDER BY blogs.createAt DESC`
  );
  return rows;
}

async function findBlogById(id) {
  const [rows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [id]);
  return rows[0];
}

async function findBlogByIdOrTitle(term) {
  const numericId = /^\d+$/.test(term) ? term : 0;
  const [rows] = await pool.query(
    'SELECT * FROM blogs WHERE id = ? OR blogTitle LIKE ?',
    [numericId, `%${term}%`]
  );
  return rows;
}

async function updateBlog(id, { blogTitle, blog, category }) {
  await pool.query(
    'UPDATE blogs SET blogTitle = ?, blog = ?, category = ? WHERE id = ?',
    [blogTitle, blog, category, id]
  );
}

async function deleteBlog(id) {
  await pool.query('DELETE FROM blogs WHERE id = ?', [id]);
}

module.exports = {
  createBlog,
  getBlogsByUser,
  getAllBlogs,
  findBlogById,
  findBlogByIdOrTitle,
  updateBlog,
  deleteBlog,
};
