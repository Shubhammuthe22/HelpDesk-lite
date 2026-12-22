import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

import express from 'express';
import cors from 'cors';
import auth, { requireAuth } from './auth.js';
import tickets from './tickets.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet(), cors(), express.json());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }), auth);
app.use('/api/auth', auth);
app.use('/api/tickets', requireAuth, tickets);

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError')
    return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: 'That email is already registered' });
  if (err.status < 500) return res.status(err.status).json({ message: 'Invalid request' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

export default app;
