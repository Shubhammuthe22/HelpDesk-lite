import { Router } from 'express';
import { Ticket, STATUSES, PRIORITIES } from './models.js';

const router = Router();
const isAdmin = (req) => req.user.role === 'admin';
// Employees only ever match their own tickets
const scope = (req) => (isAdmin(req) ? {} : { createdBy: req.user.id });
const pick = ({ title, description, priority } = {}) =>
  Object.fromEntries(Object.entries({ title, description, priority }).filter(([, v]) => v !== undefined));

router.get('/', async (req, res) => {
  const { status, priority, search } = req.query;
  const filter = scope(req);
  if (STATUSES.includes(status)) filter.status = status;
  if (PRIORITIES.includes(priority)) filter.priority = priority;
  if (typeof search === 'string' && search)
    filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  res.json(await Ticket.find(filter).populate('createdBy', 'name').sort('-createdAt'));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Ticket.create({ ...pick(req.body), createdBy: req.user.id }));
});

router.patch('/:id', async (req, res) => {
  const ticket = await Ticket.findOne({ _id: req.params.id, ...scope(req) });
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  if (isAdmin(req)) {
    if (req.body?.status !== undefined) ticket.status = req.body.status;
  } else if (ticket.status !== 'Open') {
    return res.status(403).json({ message: 'Only open tickets can be edited' });
  }
  ticket.set(pick(req.body));
  res.json(await ticket.save());
});

router.delete('/:id', async (req, res) => {
  const filter = { _id: req.params.id, ...scope(req) };
  if (!isAdmin(req)) filter.status = 'Open';
  if (!(await Ticket.findOneAndDelete(filter)))
    return res.status(404).json({ message: 'Ticket not found or cannot be deleted' });
  res.status(204).end();
});

export default router;
