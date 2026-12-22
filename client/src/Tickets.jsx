import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

const STATUSES = ['Open', 'In Progress', 'Resolved'];
const slug = (s) => s.toLowerCase().replace(' ', '-');

function TicketDialog({ ticket, onSave, onClose }) {
  const ref = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try { await onSave(Object.fromEntries(new FormData(e.target))); }
    catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{ticket._id ? 'Edit ticket' : 'New ticket'}</h2>
        <label>Title<input name="title" defaultValue={ticket.title} maxLength="100" required /></label>
        <label>Description<textarea name="description" rows="5" defaultValue={ticket.description} maxLength="1000" required /></label>
        <label>Priority
          <select name="priority" defaultValue={ticket.priority ?? 'Medium'}>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={busy}>{ticket._id ? 'Save changes' : 'Raise ticket'}</button>
        </footer>
      </form>
    </dialog>
  );
}

export default function Tickets({ user, onLogout }) {
  const [tickets, setTickets] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const isAdmin = user.role === 'admin';

  const load = useCallback(
    () => api(`/tickets?${new URLSearchParams({ search })}`)
      .then(setTickets)
      .catch((err) => (err.status === 401 ? onLogout() : setError(err.message))),
    [search],
  );
  useEffect(() => { load(); }, [load]);

  async function change(path, method, body) {
    setError('');
    try { await api(path, method, body); await load(); }
    catch (err) { err.status === 401 ? onLogout() : setError(err.message); }
  }

  async function save(body) {
    await api(editing._id ? `/tickets/${editing._id}` : '/tickets', editing._id ? 'PATCH' : 'POST', body);
    setEditing(null);
    await load();
  }

  const all = tickets ?? [];
  const count = (s) => all.filter((t) => !s || t.status === s).length;
  const shown = all.filter((t) => !status || t.status === status);

  return (
    <div className="shell">
      <aside>
        <div className="brand">HelpDesk Lite</div>
        <nav aria-label="Filter by status">
          {['', ...STATUSES].map((s) => (
            <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)}>
              {s || 'All tickets'}<span>{count(s)}</span>
            </button>
          ))}
        </nav>
        <div className="me">
          <strong>{user.name}</strong>
          <small>{isAdmin ? 'Administrator' : 'Employee'}</small>
          <button onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main>
        <header>
          <h1>{isAdmin ? 'Support queue' : 'My tickets'}</h1>
          <button className="primary" onClick={() => setEditing({})}>New ticket</button>
        </header>
        <div className="stats">
          {STATUSES.map((s) => (
            <div key={s} className={slug(s)}><b>{count(s)}</b>{s}</div>
          ))}
        </div>
        <input type="search" aria-label="Search titles" placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} />
        {error && <p className="error" role="alert">{error}</p>}

        <section>
          {shown.map((t) => (
            <article key={t._id}>
              <div>
                <h2>{t.title}</h2>
                <p>{t.description}</p>
                <small>{t.createdBy?.name}, {new Date(t.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</small>
              </div>
              <span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span>
              {isAdmin ? (
                <select className={`badge ${slug(t.status)}`} aria-label="Status" value={t.status} onChange={(e) => change(`/tickets/${t._id}`, 'PATCH', { status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              ) : <span className={`badge ${slug(t.status)}`}>{t.status}</span>}
              <div className="actions">
                {(isAdmin || t.status === 'Open') && (
                  <>
                    <button className="link" onClick={() => setEditing(t)}>Edit</button>
                    <button className="link danger" onClick={() => confirm(`Delete “${t.title}”?`) && change(`/tickets/${t._id}`, 'DELETE')}>Delete</button>
                  </>
                )}
              </div>
            </article>
          ))}
          {!shown.length && <p className="empty">{tickets ? 'No tickets match this view.' : 'Loading tickets…'}</p>}
        </section>
      </main>
      {editing && <TicketDialog ticket={editing} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  );
}
