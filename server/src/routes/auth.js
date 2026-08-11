import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "../models/User.js";

const router = Router();

const credentialsSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().email(),
  password: z.string().min(6).max(72),
});

function signToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: "7d",
  });
}

router.post("/register", async (req, res, next) => {
  try {
    const body = credentialsSchema.parse(req.body);
    if (!body.name) {
      return res.status(400).json({ error: "Name is required" });
    }
    const passwordHash = await User.hashPassword(body.password);
    const user = await User.create({
      name: body.name,
      email: body.email,
      passwordHash,
    });
    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const body = credentialsSchema.omit({ name: true }).parse(req.body);
    const user = await User.findOne({ email: body.email });
    if (!user || !(await user.verifyPassword(body.password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
