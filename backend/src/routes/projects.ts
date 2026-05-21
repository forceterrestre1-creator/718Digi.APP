import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { createProject, getProjectById, getUserProjects, updateProjectStatus, deleteProject } from '../services/projectService';

const router = Router();

// Create project
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, type, priority, budget, deadline } = req.body;
    
    if (!name || !type) {
      return res.status(400).json({ error: 'Nom et type requis' });
    }
    
    const project = await createProject(req.user.id, { name, description, type, priority, budget, deadline });
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

// Get project
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const project = await getProjectById(req.params.id);
    res.json(project);
  } catch (error) {
    res.status(404).json({ error: String(error) });
  }
});

// Get user projects
router.get('/user/:userId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const projects = await getUserProjects(req.params.userId);
    res.json(projects);
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

// Update project status
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    await updateProjectStatus(req.params.id, status);
    res.json({ message: 'Projet mis à jour' });
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

// Delete project
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await deleteProject(req.params.id);
    res.json({ message: 'Projet supprimé' });
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

export default router;
