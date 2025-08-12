'use client';
import { useEffect, useState } from 'react';

function api(path, opts={}) { return fetch(`http://localhost:4000${path}`, { credentials: 'include', ...opts }); }

export default function Page() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('change_me_please');
  const [authed, setAuthed] = useState(false);
  const [settings, setSettings] = useState({ subreddits: [], keywords: [] });
  const [leads, setLeads] = useState([]);
  const [filters, setFilters] = useState({ q: '', minScore: 5, sub: '', tag: '' });

  async function login() {
    const r = await api('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    if (r.ok) setAuthed(true);
  }

  async function loadSettings() {
    const r = await api('/api/settings');
    if (r.ok) setSettings(await r.json());
  }

  async function loadLeads() {
    const p = new URLSearchParams();
    if (filters.q) p.set('q', filters.q);
    if (filters.minScore) p.set('minScore', String(filters.minScore));
    if (filters.sub) p.set('sub', filters.sub);
    if (filters.tag) p.set('tag', filters.tag);
    const r = await api('/api/leads?' + p.toString());
    if (r.ok) setLeads(await r.json());
  }

  async function addSubreddit() {
    const name = prompt('Subreddit name like r/Shopify');
    if (!name) return;
    await api('/api/settings/subreddits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, active: true }) });
    await loadSettings();
  }

  async function addKeyword() {
    const pattern = prompt('Keyword or regex');
    if (!pattern) return;
    const weight = Number(prompt('Weight integer', '3') || '3');
    await api('/api/settings/keywords', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pattern, weight }) });
    await loadSettings();
  }

  async function removeKeyword(id) {
    await api('/api/settings/keywords/' + id, { method: 'DELETE' });
    await loadSettings();
  }

  async function runPoll() {
    await api('/api/jobs/poll', { method: 'POST' });
    await loadLeads();
  }

  async function sendDigest() {
    const to = prompt('Email to send digest to');
    await api('/api/jobs/digest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to }) });
    alert('Digest requested');
  }

  useEffect(() => { if (authed) { loadSettings(); loadLeads(); } }, [authed]);

  if (!authed) {
    return (
      <main style={{ maxWidth: 640, margin: '40px auto', padding: 16 }}>
        <h1>Paid Pain Miner</h1>
        <p>Log in using your seeded admin credentials to access the dashboard.</p>
        <div style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="email" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" />
          <button onClick={login}>Login</button>
        </div>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 1100, margin: '20px auto', padding: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Paid Pain Miner</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={runPoll}>Run fetch now</button>
          <a href="http://localhost:4000/api/leads/export.csv" target="_blank" rel="noreferrer"><button>Export CSV</button></a>
          <button onClick={sendDigest}>Send digest</button>
        </div>
      </header>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #eee' }}>
        <h3>Filters</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 200px 200px auto', gap: 8 }}>
          <input placeholder="search text" value={filters.q} onChange={e => setFilters(f => ({ ...f, q: e.target.value }))} />
          <input type="number" placeholder="min score" value={filters.minScore} onChange={e => setFilters(f => ({ ...f, minScore: Number(e.target.value) }))} />
          <select value={filters.sub} onChange={e => setFilters(f => ({ ...f, sub: e.target.value }))}>
            <option value="">All subs</option>
            {settings.subreddits.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
          <select value={filters.tag} onChange={e => setFilters(f => ({ ...f, tag: e.target.value }))}>
            <option value="">Any tag</option>
            {['tool_request','willing_to_pay','looking_for_service','integration_problem','automation'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={loadLeads}>Apply</button>
        </div>
      </section>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #eee' }}>
        <h3>Settings</h3>
        <div style={{ display: 'flex', gap: 12 }}>
          <div>
            <h4>Subreddits</h4>
            <ul>
              {settings.subreddits.map(s => <li key={s.id}>{s.name} {s.active ? '' : '(inactive)'}</li>)}
            </ul>
            <button onClick={addSubreddit}>Add subreddit</button>
          </div>
          <div>
            <h4>Keywords</h4>
            <ul>
              {settings.keywords.map(k => <li key={k.id}>{k.pattern} (w {k.weight}) <button onClick={() => removeKeyword(k.id)}>remove</button></li>)}
            </ul>
            <button onClick={addKeyword}>Add keyword</button>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <h3>Leads</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 6 }}>Score</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 6 }}>Tags</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 6 }}>Subreddit</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 6 }}>Title</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 6 }}>Author</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 6 }}>Posted</th>
            </tr>
          </thead>
          <tbody>
            {leads.map(l => (
              <tr key={l.id}>
                <td style={{ borderBottom: '1px solid #f5f5f5', padding: 6 }}>[{l.score}]</td>
                <td style={{ borderBottom: '1px solid #f5f5f5', padding: 6 }}>{l.tags}</td>
                <td style={{ borderBottom: '1px solid #f5f5f5', padding: 6 }}>{l.subreddit?.name}</td>
                <td style={{ borderBottom: '1px solid #f5f5f5', padding: 6 }}>
                  <a href={l.url} target="_blank" rel="noreferrer">{l.title}</a>
                </td>
                <td style={{ borderBottom: '1px solid #f5f5f5', padding: 6 }}>{l.author}</td>
                <td style={{ borderBottom: '1px solid #f5f5f5', padding: 6 }}>{new Date(l.postedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
