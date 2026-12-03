import { isValidObjectId } from 'mongoose';
import Project from '../models/Project.js';

// Finds a project and makes sure the logged-in user owns it.
// If not, it sends the error (404 or 403) and returns null.
export async function findOwnedProject(projectId, req, res) {
  if (!isValidObjectId(projectId)) {
    res.status(404).json({ message: 'No project found with this id!' });
    return null;
  }

  const project = await Project.findById(projectId);

  if (!project) {
    res.status(404).json({ message: 'No project found with this id!' });
    return null;
  }

  if (project.user.toString() !== req.user._id) {
    res.status(403).json({ message: 'User is not authorized to access this project.' });
    return null;
  }

  return project;
}
