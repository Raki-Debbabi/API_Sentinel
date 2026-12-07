import { COOKIE_NAME, verifyToken } from '../utils/token.js';

export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    req.userId = verifyToken(token).sub;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}
