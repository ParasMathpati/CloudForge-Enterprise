const {
  createTask,
  getTasksByUser,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../services/taskService');


const validPriorities = ['low', 'medium', 'high'];

const create = async (req, res) => {
  try {
    const { title, description, priority, due_date } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required.',
      });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({
        message: 'Task title cannot exceed 200 characters.',
      });
    }

    if (
      priority !== undefined &&
      !validPriorities.includes(priority)
    ) {
      return res.status(400).json({
        message: 'Priority must be low, medium or high.',
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== 'string'
    ) {
      return res.status(400).json({
        message: 'Description must be a string.',
      });
    }

    if (
      due_date !== undefined &&
      due_date !== null &&
      (typeof due_date !== 'string' || Number.isNaN(Date.parse(due_date)))
    ) {
      return res.status(400).json({
        message: 'Due date must be a valid date.',
      });
    }

    const task = await createTask(req.user.id, {
      title: title.trim(),
      description,
      priority,
      due_date,
    });

    return res.status(201).json({
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    console.error('Create task error:', error.message);

    return res.status(500).json({
      message: 'Internal server error.',
    });
  }
};

const getAll = async (req, res) => {
  try {
    const tasks = await getTasksByUser(req.user.id);

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error('Get tasks error:', error.message);

    return res.status(500).json({
      message: 'Internal server error.',
    });
  }
};

const getOne = async (req, res) => {
  try {
    const task = await getTaskById(req.user.id, req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.',
      });
    }

    return res.status(200).json({ task });
  } catch (error) {
    console.error('Get task error:', error.message);

    return res.status(500).json({
      message: 'Internal server error.',
    });
  }
};
const update = async (req, res) => {
  try {
    const { title, description, status, priority, due_date } = req.body;

    const validStatuses = ['pending', 'in_progress', 'completed'];
    const validPriorities = ['low', 'medium', 'high'];

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        message: 'At least one field is required.',
      });
    }

    if (title !== undefined &&
        (typeof title !== 'string' || !title.trim() || title.length > 200)) {
      return res.status(400).json({
        message: 'Title must be between 1 and 200 characters.',
      });
    }

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid task status.',
      });
    }

    if (priority !== undefined && !validPriorities.includes(priority)) {
      return res.status(400).json({
        message: 'Invalid task priority.',
      });
    }

    if (description !== undefined &&
        description !== null &&
        typeof description !== 'string') {
      return res.status(400).json({
        message: 'Description must be a string or null.',
      });
    }

    if (due_date !== undefined &&
        due_date !== null &&
        (typeof due_date !== 'string' || Number.isNaN(Date.parse(due_date)))) {
      return res.status(400).json({
        message: 'Invalid due date.',
      });
    }

    const task = await updateTask(req.user.id, req.params.id, {
      title: title === undefined ? undefined : title.trim(),
      description,
      status,
      priority,
      due_date,
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      message: 'Task updated successfully.',
      task,
    });
  } catch (error) {
    console.error('Update task error:', error.message);

    return res.status(500).json({
      message: 'Internal server error.',
    });
  }
};

const remove = async (req, res) => {
  try {
    const task = await deleteTask(req.user.id, req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      message: 'Task deleted successfully.',
      id: task.id,
    });
  } catch (error) {
    console.error('Delete task error:', error.message);

    return res.status(500).json({
      message: 'Internal server error.',
    });
  }
};
module.exports = {
  create,
  getAll,
  getOne,
  update,
  remove,
};
