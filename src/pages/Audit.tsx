import { useState } from 'react';
import { IconDownload, IconHistory } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Badge, Empty } from '../components/ui';
import { PageHead, SearchBox } from '../components/kit';
import { fmtStamp } from '../data/utils';
import { downloadCsv } from '../data/rules';

export default function Audit() {
  const { state, update } = useStore();
  const [area, setArea] = useState('All');
  const [who, setWho] = useState('All');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [q, setQ] = useState('');
  const areas = [...new Set(state.history.map((h) => h.area))].sort();
  const people = [...new Set(state.history.map((h) => h.who))].sort();
  const list = state.history.filter(
    (h) => (area === 'All' || h.area === area) && (who === 'All' || h.who === who) && (!from || h.time.slice(0, 10) >= from) && (!to || h.time.slice(0, 10) <= to) && (h.text + h.who + h.area).toLowerCase().includes(q.toLowerCase()),
  );
  const filtered = area !== 'All' || who !== 'All' || from || to || q;
  return (
    <>
      <PageHead
        title="Who did what, and when"
        text="Every important action by RigSetGo staff is saved here with the person, the time and the reason. It cannot be changed or deleted."
        actions={
          <button
            className="btn btn-secondary"
            onClick={() => {
              downloadCsv('rigsetgo-audit-history.csv', [['Time', 'Person', 'Area', 'What happened'], ...list.map((h) => [h.time, h.who, h.area, h.text])]);
              update(() => undefined, { history: `Downloaded audit history (${list.length} entries)`, area: 'Audit', toast: 'Audit history downloaded', tone: 'info' });
            }}
          >
            <IconDownload size={18} /> Download CSV
          </button>
        }
      />
      <section className="card">
        <div className="row wrap">
          <select className="select" value={area} onChange={(e) => setArea(e.target.value)} style={{ width: 180 }} aria-label="Area">
            <option value="All">All areas</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <select className="select" value={who} onChange={(e) => setWho(e.target.value)} style={{ width: 180 }} aria-label="Person">
            <option value="All">All people</option>
            {people.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" style={{ width: 170 }} />
          <span className="muted small">to</span>
          <input className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" style={{ width: 170 }} />
          <SearchBox value={q} onChange={setQ} placeholder="Search actions" width={240} />
          {filtered && (
            <button
              className="link"
              onClick={() => {
                setArea('All');
                setWho('All');
                setFrom('');
                setTo('');
                setQ('');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="tiny muted">
          {list.length} of {state.history.length} entries
        </div>
        {list.length === 0 ? (
          <Empty title="No matching entries" text="Try other filters." icon={<IconHistory size={28} />} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Person</th>
                  <th>Area</th>
                  <th>What happened</th>
                </tr>
              </thead>
              <tbody>
                {list.map((h) => (
                  <tr key={h.id}>
                    <td className="small" style={{ whiteSpace: 'nowrap' }}>
                      {fmtStamp(h.time)}
                    </td>
                    <td className="small strong">{h.who}</td>
                    <td>
                      <Badge tone="grey">{h.area}</Badge>
                    </td>
                    <td className="small">{h.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
