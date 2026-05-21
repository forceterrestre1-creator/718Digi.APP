import express from 'express';
import cors from 'cors';
import { config } from './config';
import { initializeDatabase } from './config/database';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: config.app.name, version: config.app.version });
});

// Start server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(config.port, () => {
      console.log(`\n🚀 Serveur ${config.app.name} v${config.app.version} démarré sur http://localhost:${config.port}`);
      console.log(`📊 Environnement: ${config.nodeEnv}`);
      console.log(`🤖 API Mistral configurée\n`);
    });
  } catch (error) {
    console.error('Erreur au démarrage du serveur:', error);
    process.exit(1);
  }
}

startServer();
