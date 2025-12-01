import { Request, Response } from "express";
import * as authService from "../services/authService";

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await authService.registerUser(email, password);
    res.status(201).json({ message: "User registered", user });
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(400).json({ error: "User already exists" });
    }
    res.status(500).json({ error: "Registration failed" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const result = await authService.loginUser(email, password);

    if (!result) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({ token: result.token });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
};
