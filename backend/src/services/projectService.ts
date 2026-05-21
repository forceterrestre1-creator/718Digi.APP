import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;
  type: string;
  status: string;
  priority: string;
  budget?: number;
  deadline?: string;
}

export async function createProject(userId: string, projectData: any): Promise<Project> {
  const connection = await pool.getConnection();
  try {
    const projectId = uuidv4();
    
    await connection.execute(
      `INSERT INTO projects (id, userId, name, description, type, status, priority, budget, deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [projectId, userId, projectData.name, projectData.description, projectData.type, 'draft', projectData.priority || 'medium', projectData.budget, projectData.deadline]
    );
    
    return { id: projectId, ...projectData, status: 'draft' } as Project;
  } finally {
    connection.release();
  }
}

export async function getProjectById(projectId: string): Promise<Project> {
  const connection = await pool.getConnection();
  try {
    const [rows]: any = await connection.execute(
      'SELECT * FROM projects WHERE id = ?',
      [projectId]
    );
    
    if (rows.length === 0) {
      throw new Error('Projet non trouvé');
    }
    
    return rows[0];
  } finally {
    connection.release();
  }
}

export async function getUserProjects(userId: string): Promise<Project[]> {
  const connection = await pool.getConnection();
  try {
    const [rows]: any = await connection.execute(
      'SELECT * FROM projects WHERE userId = ? ORDER BY createdAt DESC',
      [userId]
    );
    
    return rows;
  } finally {
    connection.release();
  }
}

export async function updateProjectStatus(projectId: string, status: string): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.execute(
      'UPDATE projects SET status = ?, updatedAt = NOW() WHERE id = ?',
      [status, projectId]
    );
  } finally {
    connection.release();
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.execute(
      'DELETE FROM projects WHERE id = ?',
      [projectId]
    );
  } finally {
    connection.release();
  }
}
