import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { config } from '../config';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  role: string;
  status: string;
}

export async function registerUser(userData: any): Promise<User> {
  const connection = await pool.getConnection();
  try {
    const userId = uuidv4();
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    await connection.execute(
      `INSERT INTO users (id, email, password, firstName, lastName, company, phone)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, userData.email, hashedPassword, userData.firstName, userData.lastName, userData.company, userData.phone]
    );
    
    return { id: userId, email: userData.email, firstName: userData.firstName, lastName: userData.lastName, company: userData.company, phone: userData.phone, role: 'user', status: 'active' };
  } finally {
    connection.release();
  }
}

export async function loginUser(email: string, password: string): Promise<{ user: User; token: string }> {
  const connection = await pool.getConnection();
  try {
    const [rows]: any = await connection.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (rows.length === 0) {
      throw new Error('Utilisateur non trouvé');
    }
    
    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      throw new Error('Mot de passe incorrect');
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiry }
    );
    
    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  } finally {
    connection.release();
  }
}

export async function getUserById(userId: string): Promise<User> {
  const connection = await pool.getConnection();
  try {
    const [rows]: any = await connection.execute(
      'SELECT id, email, firstName, lastName, company, phone, role, status FROM users WHERE id = ?',
      [userId]
    );
    
    if (rows.length === 0) {
      throw new Error('Utilisateur non trouvé');
    }
    
    return rows[0];
  } finally {
    connection.release();
  }
}
