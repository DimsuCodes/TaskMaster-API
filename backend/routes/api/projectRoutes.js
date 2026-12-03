import { Router } from 'express';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import { authMiddleware } from '../../utils/auth.js';
import { findOwnedProject } from '../../utils/ownership.js';

const router = Router();

// Every project route needs a logged-in user (a valid token)
router.use(authMiddleware);

// GET /api/projects - Get all projects owned by the logged-in user
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id });
    res.json(projects);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET /api/projects/:id - Get one project (only if you own it)
router.get('/:id', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.id, req, res);
    if (!project) return;
    res.json(project);
  } catch (err) {
    res.status(500).json(err);
  }
});

// POST /api/projects - Create a project owned by the logged-in user
router.post('/', async (req, res) => {
  try {
    const project = await Project.create({
      name: req.body.name,
      description: req.body.description,
      user: req.user._id,
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json(err);
  }
});

// PUT /api/projects/:id - Update a project (only if you own it)
router.put('/:id', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.id, req, res);
    if (!project) return;

    // only these fields can change, so nobody can switch the owner
    if (req.body.name !== undefined) project.name = req.body.name;
    if (req.body.description !== undefined) project.description = req.body.description;

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(400).json(err);
  }
});

// DELETE /api/projects/:id - Delete a project (only if you own it)
router.delete('/:id', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.id, req, res);
    if (!project) return;

    // delete the project's tasks too, so none are left behind
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: 'Project and its tasks deleted!' });
  } catch (err) {
    res.status(500).json(err);
  }
});

export default router;
