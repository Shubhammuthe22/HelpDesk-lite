import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import app from './app.js';

const { MONGO_URI, JWT_SECRET, PORT = 5001 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET');

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  app.use(express.static(dist));
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
