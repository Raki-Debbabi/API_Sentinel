import bcrypt from 'bcryptjs';
import { z } from 'zod';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { setAuthCookie, clearAuthCookie } from '../utils/token.js';

export const signupSchema = z.object({
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.-]+$/, 'Letters, numbers, . _ - only'),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8, 'At least 8 characters').max(72), // bcrypt ignores bytes past 72
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(72),
});

const publicUser = (u) => ({ id: u._id, username: u.username, email: u.email });

// Compared against when the email is unknown, so response time doesn't reveal valid emails.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export const signup = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await User.create({ username, email, passwordHash });
    setAuthCookie(res, user._id);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'value';
      return res.status(409).json({ message: `This ${field} is already in use` });
    }
    throw err;
  }
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) return res.status(401).json({ message: 'Invalid email or password' });
  setAuthCookie(res, user._id);
  res.json({ user: publicUser(user) });
});

export const logout = (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
};

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    clearAuthCookie(res);
    return res.status(401).json({ message: 'Not authenticated' });
  }
  res.json({ user: publicUser(user) });
});
