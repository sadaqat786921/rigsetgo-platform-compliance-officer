import { useNavigate } from 'react-router-dom';
import { IconArrowRight, IconAlertTriangle, IconFileText } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Avatar, Badge } from '../components/ui';
import { Kpi } from '../components/kit';
import { ME } from '../data/seed';
import { companyName, daysUntil, fmtDate, fmtStamp, listingName, shortDate } from '../data/utils';
import { docsExpiring, docsToReview, listingQueue, reportedReviews, storefrontQueue, verificationChecks, waitingVerification } from '../data/rules';

export default function Dashboard() {
  const { state } = useStore();
  const nav = useNavigate();
  const waiting = waitingVerification(state);
  const toReview = docsToReview(state);
  const expiring = [...docsExpiring(state)].sort((a, b) => a.expires.localeCompare(b.expires));
  const paused = state.docs.filter((d) => d.status === 'Expired' && d.listingId);
  const listings = listingQueue(state);
  const storefront = storefrontQueue(state);
  const reviews = reportedReviews(state);
  const myActivity = state.history.filter((h) => h.who === ME.name).slice(0, 5);

  const queues = [
    { n: waiting.length, label: 'Suppliers waiting for verification', to: '/verification' },
    { n: toReview.length, label: 'Documents waiting for review', to: '/compliance' },
    { n: expiring.length, label: 'Documents expired or expiring in 30 days', to: '/compliance?tab=Expiring' },
    { n: listings.filter((l) => l.status === 'Under review').length, label: 'New or changed listings to check', to: '/listings' },
    { n: listings.filter((l) => l.flag === 'Reported').length, label: 'Reported listings', to: '/listings?tab=Reported' },
    { n: storefront.length, label: 'Storefront name, phone or email changes', to: '/listings?tab=Storefront changes' },
    { n: reviews.length, label: 'Reported reviews', to: '/reviews' },
  ];

  return (
    <>
      <div className="grid g4">
        <Kpi label="Suppliers to verify" value={waiting.length} sub={`${waiting.filter((c) => c.status === 'Needs information').length} waiting for the supplier`} warn={waiting.length > 0} onClick={() => nav('/verification')} />
        <Kpi label="Documents to review" value={toReview.length} sub={`${expiring.length} expired or expiring soon`} warn={toReview.length > 0} onClick={() => nav('/compliance')} />
        <Kpi label="Listings to check" value={listings.length + storefront.length} sub={`${storefront.length} storefront ${storefront.length === 1 ? 'change' : 'changes'}`} warn={listings.length + storefront.length > 0} onClick={() => nav('/listings')} />
        <Kpi label="Reported reviews" value={reviews.length} sub="Keep or remove with a reason" warn={reviews.length > 0} onClick={() => nav('/reviews')} />
      </div>

      {paused.length > 0 && (
        <div className="banner danger">
          <IconAlertTriangle size={20} />
          <div className="grow">
            <b>Bookings paused:</b> {paused.map((d) => `${listingName(state, d.listingId!)} (${companyName(state, d.companyId)}) — ${d.name.toLowerCase()} expired ${shortDate(d.expires)}`).join('; ')}.
          </div>
          <button className="btn btn-sm btn-secondary" onClick={() => nav('/compliance?tab=Expiring')}>
            See documents
          </button>
        </div>
      )}

      <div className="grid g-wide">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Suppliers waiting for you</h3>
              <div className="sub">Oldest first. Approve only when every check is done.</div>
            </div>
            <button className="link" onClick={() => nav('/verification')}>
              All suppliers
            </button>
          </div>
          {waiting.length === 0 && <div className="muted small">No suppliers are waiting.</div>}
          <div className="col gap-0">
            {[...waiting]
              .sort((a, b) => (a.submittedOn ?? '').localeCompare(b.submittedOn ?? ''))
              .map((c) => {
                const checks = verificationChecks(state, c);
                const done = checks.filter((x) => x.ok).length;
                return (
                  <div key={c.id} className="qrow" style={{ cursor: 'pointer' }} onClick={() => nav(`/verification/${c.id}`)}>
                    <Avatar name={c.name} size="sm" />
                    <div className="grow">
                      <div className="strong">{c.name}</div>
                      <div className="tiny muted">{c.submittedOn ? `Sent ${fmtDate(c.submittedOn)}` : ''}{c.statusReason ? ` · Asked for: ${c.statusReason}` : ''}</div>
                    </div>
                    <Badge tone={done === checks.length ? 'green' : 'orange'}>
                      {done} of {checks.length} checks
                    </Badge>
                    <Badge tone={c.status === 'Needs information' ? 'orange' : undefined}>{c.status}</Badge>
                    <IconArrowRight size={18} color="var(--muted)" />
                  </div>
                );
              })}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>Work waiting</h3>
          </div>
          <div className="col gap-0">
            {queues.map((q) => (
              <div key={q.label} className="qrow" style={{ cursor: 'pointer' }} onClick={() => nav(q.to)}>
                <span className={`n ${q.n === 0 ? 'zero' : ''}`}>{q.n}</span>
                <span className="grow small">{q.label}</span>
                <IconArrowRight size={18} color="var(--muted)" />
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid g2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Expiry dates to watch</h3>
              <div className="sub">Expired and expiring in the next 30 days</div>
            </div>
            <button className="link" onClick={() => nav('/compliance?tab=Expiring')}>
              Documents
            </button>
          </div>
          {expiring.length === 0 && <div className="muted small">Nothing expires in the next 30 days.</div>}
          {expiring.map((d) => {
            const left = daysUntil(d.expires);
            return (
              <div key={d.id} className="row between">
                <div className="row">
                  <IconFileText size={20} color="var(--navy)" />
                  <div>
                    <div className="small strong">{d.name}</div>
                    <div className="tiny muted">
                      {companyName(state, d.companyId)}
                      {d.listingId ? ` · ${listingName(state, d.listingId)}` : ''}
                      {d.reminded ? ' · reminder sent' : ''}
                    </div>
                  </div>
                </div>
                <Badge tone={left < 0 ? 'red' : 'orange'}>{left < 0 ? `Expired ${-left} days ago` : `In ${left} days`}</Badge>
              </div>
            );
          })}
        </section>
        <section className="card">
          <div className="card-head">
            <h3>My recent decisions</h3>
            <button className="link" onClick={() => nav('/audit')}>
              Audit history
            </button>
          </div>
          {myActivity.length === 0 && <div className="muted small">Nothing yet today.</div>}
          {myActivity.map((h) => (
            <div key={h.id} className="row top">
              <Badge tone="grey">{h.area}</Badge>
              <div>
                <div className="small">{h.text}</div>
                <div className="tiny muted">{fmtStamp(h.time)}</div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
