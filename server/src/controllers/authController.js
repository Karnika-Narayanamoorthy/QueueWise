const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

const JWT_SECRET  = process.env.JWT_SECRET  || 'changeme-use-a-long-random-secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

/** Sign a JWT for a given user document */
function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

/** Serialise the user fields we are willing to send to the client */
function publicUser(user) {
  return { _id: user._id, name: user.name, email: user.email, role: user.role };
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  const errors = [];

  if (!name || typeof name !== 'string' || !name.trim())
    errors.push('Name is required');
  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim()))
    errors.push('A valid email is required');
  if (!password || typeof password !== 'string' || password.length < 6)
    errors.push('Password must be at least 6 characters');

  if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });

  try {
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) return res.status(409).json({ error: 'An account with that email already exists' });

    const user = await User.create({ name: name.trim(), email: email.trim(), password });
    const token = signToken(user);

    return res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const details = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: 'Validation failed', details });
    }
    console.error('[authController] register error:', err);
    return res.status(503).json({ error: 'Database unavailable. Could not create account.' });
  }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
async function login(req, res) {
  const { email, password } = req.body ?? {};

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  try {
    // .select('+password') re-includes the field hidden by default
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    const token = signToken(user);
    return res.json({ token, user: publicUser(user) });
  } catch (err) {
    console.error('[authController] login error:', err);
    return res.status(503).json({ error: 'Database unavailable. Could not log in.' });
  }
}

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
// Protected — requires the JWT middleware to have set req.user
async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: publicUser(user) });
  } catch (err) {
    console.error('[authController] getMe error:', err);
    return res.status(503).json({ error: 'Database unavailable.' });
  }
}

module.exports = { register, login, getMe };
