import { test } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

test('tickets need a login', async () => {
  assert.equal((await request(app).get('/api/tickets')).status, 401);
});
test('short password is rejected', async () => {
  const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@b.co', password: '123' });
  assert.equal(res.status, 400);
});
test('login rejects non-text input', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: 'x' });
  assert.equal(res.status, 400);
});
