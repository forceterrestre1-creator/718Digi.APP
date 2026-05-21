import { Router, Request, Response } from 'express';
import { registerUser, loginUser, getUserById } from '../services/authService';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, company, phone } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }
    
    const user = await registerUser({ email, password, firstName, lastName, company, phone });
    res.status(201).json({ message: 'Utilisateur créé', user });
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }
    
    const { user, token } = await loginUser(email, password);
    res.json({ message: 'Connexion réussie', user, token });
  } catch (error) {
    res.status(401).json({ error: String(error) });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getUserById(req.user.id);
    res.json(user);
  } catch (error) {
    res.status(404).json({ error: String(error) });
  }
});

export default router;
