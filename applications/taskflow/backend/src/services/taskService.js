const pool = require('../config/database');

const createTask = async (userId, task) => {
  const { title, description, priority, due_date } = task;

  const query = `
    INSERT INTO tasks (user_id, title, description, priority, due_date)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;

  const { rows } = await pool.query(query, [
    userId,
    title,
    description || null,
    priority || 'medium',
    due_date || null,
  ]);

  return rows[0];
};

const getTasksByUser = async (userId) => {
  const query = `
    SELECT *
    FROM tasks
    WHERE user_id = $1
    ORDER BY created_at DESC
  `;

  const { rows } = await pool.query(query, [userId]);

  return rows;
};

const getTaskById = async (userId, taskId) => {
  const query = `
    SELECT *
    FROM tasks
    WHERE id = $1 AND user_id = $2
  `;

  const { rows } = await pool.query(query, [taskId, userId]);

  return rows[0] || null;
};

const updateTask = async (userId, taskId, updates) => {
  const allowedFields = [
    'title',
    'description',
    'status',
    'priority',
    'due_date',
  ];

  const values = [];
  const setClauses = [];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      values.push(updates[field]);
      setClauses.push(`${field} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return getTaskById(userId, taskId);
  }

  setClauses.push('updated_at = CURRENT_TIMESTAMP');

  values.push(taskId);
  const taskIdIndex = values.length;

  values.push(userId);
  const userIdIndex = values.length;

  const query = `
    UPDATE tasks
    SET ${setClauses.join(', ')}
    WHERE id = $${taskIdIndex} AND user_id = $${userIdIndex}
    RETURNING *
  `;

  const { rows } = await pool.query(query, values);

  return rows[0] || null;
};

const deleteTask = async (userId, taskId) => {
  const query = `
    DELETE FROM tasks
    WHERE id = $1 AND user_id = $2
    RETURNING id
  `;

  const { rows } = await pool.query(query, [taskId, userId]);

  return rows[0] || null;
};

module.exports = {
  createTask,
  getTasksByUser,
  getTaskById,
  updateTask,
  deleteTask,
};
