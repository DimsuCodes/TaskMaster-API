import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import Task from '../../models/Task.js';
import { authMiddleware } from '../../utils/auth.js';
import { findOwnedProject } from '../../utils/ownership.js';

const router = Router();

// Every task route needs a logged-in user (a valid token)
router.use(authMiddleware);

// POST /api/projects/:projectId/tasks - Add a task to a project you own
router.post('/projects/:projectId/tasks', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.projectId, req, res);
    if (!project) return;

    const task = await Task.create({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      project: project._id,
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json(err);
  }
});

// GET /api/projects/:projectId/tasks - Get all tasks in a project you own
router.get('/projects/:projectId/tasks', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.projectId, req, res);
    if (!project) return;

    const tasks = await Task.find({ project: project._id });
    res.json(tasks);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Finds a task and checks that the logged-in user owns its project.
// If not, it sends the error (404 or 403) and returns null.
async function findOwnedTask(taskId, req, res) {
  if (!isValidObjectId(taskId)) {
    res.status(404).json({ message: 'No task found with this id!' });
    return null;
  }

  const task = await Task.findById(taskId).populate('project');

  if (!task) {
    res.status(404).json({ message: 'No task found with this id!' });
    return null;
  }

  if (!task.project || task.project.user.toString() !== req.user._id) {
    res.status(403).json({ message: 'User is not authorized to access this task.' });
    return null;
  }

  return task;
}

// PUT /api/tasks/:taskId - Update a task (only if you own its project)
router.put('/tasks/:taskId', async (req, res) => {
  try {
    const task = await findOwnedTask(req.params.taskId, req, res);
    if (!task) return;

    // only these fields can change, so nobody can move it to another project
    if (req.body.title !== undefined) task.title = req.body.title;
    if (req.body.description !== undefined) task.description = req.body.description;
    if (req.body.status !== undefined) task.status = req.body.status;

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json(err);
  }
});

// DELETE /api/tasks/:taskId - Delete a task (only if you own its project)
router.delete('/tasks/:taskId', async (req, res) => {
  try {
    const task = await findOwnedTask(req.params.taskId, req, res);
    if (!task) return;

    await task.deleteOne();
    res.json({ message: 'Task deleted!' });
  } catch (err) {
    res.status(500).json(err);
  }
});

export default router;
