import type { ReactNode } from 'react';
import { IconSearch } from '@tabler/icons-react';
import type { TimelineEvent } from '../data/types';
import { fmtStamp } from '../data/utils';

export function PageHead({ title, text, actions }: { title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h2 style={{ fontSize: 22 }}>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
  );
}

export function Kpi({ label, value, sub, warn, onClick }: { label: string; value: ReactNode; sub?: string; warn?: boolean; onClick?: () => void }) {
  return (
    <button className="kpi" style={{ textAlign: 'left', cursor: onClick ? 'pointer' : 'default', border: warn ? '1.5px solid var(--orange)' : undefined }} onClick={onClick}>
      <div className="muted small strong">{label}</div>
      <div className="big-num" style={{ fontSize: 30 }}>
        {value}
      </div>
      {sub && <div className="tiny muted">{sub}</div>}
    </button>
  );
}

export function SearchBox({ value, onChange, placeholder, width = 280 }: { value: string; onChange: (v: string) => void; placeholder: string; width?: number }) {
  return (
    <div className="search" style={{ width }}>
      <IconSearch size={18} color="var(--muted)" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  );
}

export function Timeline({ items }: { items: TimelineEvent[] }) {
  if (items.length === 0) return <div className="muted small">Nothing yet.</div>;
  return (
    <div className="timeline">
      {[...items].reverse().map((t, i) => (
        <div key={i} className="t">
          <i />
          <div>
            <div className="small">{t.text}</div>
            <div className="tiny muted">{fmtStamp(t.time)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** A label + value line in detail cards. */
export function Line({ label, children, strong }: { label: string; children: ReactNode; strong?: boolean }) {
  return (
    <div className="row between" style={{ padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
      <span className="muted small">{label}</span>
      <span className={strong ? 'strong' : 'small'} style={{ textAlign: 'right' }}>
        {children}
      </span>
    </div>
  );
}

export function Check({ ok, label, note }: { ok: boolean; label: string; note?: string }) {
  return (
    <div className="row top" style={{ gap: 10 }}>
      <span className={`badge ${ok ? 'b-green' : 'b-orange'}`} style={{ minWidth: 64, justifyContent: 'center' }}>
        {ok ? 'Done' : 'Missing'}
      </span>
      <div>
        <div className="small strong">{label}</div>
        {note && <div className="tiny muted">{note}</div>}
      </div>
    </div>
  );
}
