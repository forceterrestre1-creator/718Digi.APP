import mysql from 'mysql2/promise';
import { config } from './index';

const pool = mysql.createPool({
  host: config.database.host,
  user: config.database.user,
  password: config.database.password,
  database: config.database.database,
  port: config.database.port,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Initialiser la base de données
export async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    
    // Table Users
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        firstName VARCHAR(100),
        lastName VARCHAR(100),
        company VARCHAR(255),
        phone VARCHAR(20),
        role ENUM('user', 'admin') DEFAULT 'user',
        status ENUM('active', 'inactive') DEFAULT 'active',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // Table Projects
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS projects (
        id VARCHAR(36) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        name VARCHAR(255) NOT NULL,
        description LONGTEXT,
        type ENUM('digitalisation', 'conception', 'impression', 'support') NOT NULL,
        status ENUM('draft', 'in_progress', 'completed', 'archived') DEFAULT 'draft',
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        budget DECIMAL(10, 2),
        deadline DATE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Table Tasks
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(36) PRIMARY KEY,
        projectId VARCHAR(36) NOT NULL,
        userId VARCHAR(36) NOT NULL,
        agentType ENUM('digitalisation', 'conception', 'impression', 'support') NOT NULL,
        title VARCHAR(255) NOT NULL,
        description LONGTEXT,
        status ENUM('pending', 'in_progress', 'completed', 'failed') DEFAULT 'pending',
        input LONGTEXT,
        output LONGTEXT,
        result JSON,
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        progress INT DEFAULT 0,
        executedAt TIMESTAMP NULL,
        completedAt TIMESTAMP NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Table Agent Logs
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS agent_logs (
        id VARCHAR(36) PRIMARY KEY,
        taskId VARCHAR(36) NOT NULL,
        agentType VARCHAR(100) NOT NULL,
        prompt TEXT NOT NULL,
        response LONGTEXT NOT NULL,
        tokens_used INT,
        duration INT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
      )
    `);
    
    // Table Notifications
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(36) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        projectId VARCHAR(36),
        taskId VARCHAR(36),
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message LONGTEXT NOT NULL,
        isRead BOOLEAN DEFAULT FALSE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
      )
    `);
    
    connection.release();
    console.log('✅ Base de données initialisée avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la base de données:', error);
    throw error;
  }
}

export default pool;
