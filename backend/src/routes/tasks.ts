import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { createTask, getTaskById, getProjectTasks } from '../services/taskService';

const router = Router();

// Create task
router.post('/create', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, agentType, taskDescription } = req.body;
    
    if (!projectId || !agentType || !taskDescription) {
      return res.status(400).json({ error: 'ProjectId, agentType et taskDescription requis' });
    }
    
    const task = await createTask(projectId, req.user.id, agentType, taskDescription);
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

// Get task
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const task = await getTaskById(req.params.id);
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: String(error) });
  }
});

// Get project tasks
router.get('/project/:projectId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const tasks = await getProjectTasks(req.params.projectId);
    res.json(tasks);
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

export default router;
