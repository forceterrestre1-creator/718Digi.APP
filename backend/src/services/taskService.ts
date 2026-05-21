import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { executeAgent } from '../agents/mistralAgents';

export async function createTask(projectId: string, userId: string, agentType: string, description: string): Promise<any> {
  const connection = await pool.getConnection();
  try {
    const taskId = uuidv4();
    const now = new Date();
    
    await connection.execute(
      `INSERT INTO tasks (id, projectId, userId, agentType, title, description, status, input, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, 'in_progress', ?, ?)`,
      [taskId, projectId, userId, agentType, `Tâche ${agentType} - ${now.getTime()}`, description, description, now]
    );
    
    // Exécuter l'agent en arrière-plan
    executeAgentTask(taskId, agentType, description).catch(err => console.error('Erreur tâche:', err));
    
    return { id: taskId, status: 'in_progress' };
  } finally {
    connection.release();
  }
}

async function executeAgentTask(taskId: string, agentType: string, input: string) {
  const connection = await pool.getConnection();
  try {
    const startTime = Date.now();
    const result = await executeAgent(agentType, input);
    const duration = Date.now() - startTime;
    
    await connection.execute(
      `UPDATE tasks SET status = 'completed', output = ?, result = ?, progress = 100, completedAt = NOW()
       WHERE id = ?`,
      [result, JSON.stringify({ success: true, output: result }), taskId]
    );
    
    // Créer un log d'agent
    const logId = uuidv4();
    await connection.execute(
      `INSERT INTO agent_logs (id, taskId, agentType, prompt, response, duration, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [logId, taskId, agentType, input, result, duration]
    );
  } catch (error) {
    await connection.execute(
      `UPDATE tasks SET status = 'failed', output = ?, progress = 0 WHERE id = ?`,
      [String(error), taskId]
    );
  } finally {
    connection.release();
  }
}

export async function getTaskById(taskId: string): Promise<any> {
  const connection = await pool.getConnection();
  try {
    const [rows]: any = await connection.execute(
      'SELECT * FROM tasks WHERE id = ?',
      [taskId]
    );
    
    if (rows.length === 0) {
      throw new Error('Tâche non trouvée');
    }
    
    return rows[0];
  } finally {
    connection.release();
  }
}

export async function getProjectTasks(projectId: string): Promise<any[]> {
  const connection = await pool.getConnection();
  try {
    const [rows]: any = await connection.execute(
      'SELECT * FROM tasks WHERE projectId = ? ORDER BY createdAt DESC',
      [projectId]
    );
    
    return rows;
  } finally {
    connection.release();
  }
}
