import { pool } from "../db";

export const getUserById = async (userId: string) => {
  const result = await pool.query(
    "SELECT id, email, created_at FROM users WHERE id = $1",
    [userId]
  );

  return result.rows[0];
};

export const getUserByEmail = async (email: string) => {
  const result = await pool.query(
    "SELECT id, email, created_at FROM users WHERE email = $1",
    [email]
  );

  return result.rows[0];
};
