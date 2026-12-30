const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const createUser = async ({ name, email, password }) => {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const query = `
    INSERT INTO users (name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, created_at
  `;

  const { rows } = await pool.query(query, [
    name,
    email.toLowerCase(),
    passwordHash,
  ]);

  return rows[0];
};

const findUserByEmail = async (email) => {
  const query = `
    SELECT id, name, email, password_hash, created_at
    FROM users
    WHERE email = $1
  `;

  const { rows } = await pool.query(query, [email.toLowerCase()]);

  return rows[0] || null;
};

module.exports = {
  createUser,
  findUserByEmail,
};
