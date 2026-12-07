import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { IconListCheck, IconAlertTriangle, IconFileText } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Badge, ConfirmDialog, Empty, Modal, ReasonDialog, Tabs } from '../components/ui';
import { Check, Line, PageHead, SearchBox } from '../components/kit';
import type { Listing } from '../data/types';
import { ME } from '../data/seed';
import { companyName, fmtStamp, money, shortDate } from '../data/utils';
import { storefrontQueue } from '../data/rules';
import { listingPaused, stamp } from '../data/actions';
import { img } from '../data/images';

type LTab = 'To check' | 'New' | 'Changed' | 'Reported' | 'Storefront changes' | 'All';
const TABS: LTab[] = ['To check', 'New', 'Changed', 'Reported', 'Storefront changes', 'All'];
const inTab = (l: Listing, t: LTab) =>
  t === 'All' ? true : t === 'To check' ? l.status === 'Under review' || (l.flag === 'Reported' && l.status === 'Published') : t === 'New' ? l.flag === 'New listing' && l.status === 'Under review' : t === 'Changed' ? l.flag === 'Changed' && l.status === 'Under review' : t === 'Reported' ? l.flag === 'Reported' && l.status === 'Published' : false;

type Act = '' | 'approve' | 'fix' | 'down' | 'restore' | 'dismiss';

export default function Listings() {
  const { state, update } = useStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<LTab>((params.get('tab') as LTab) || 'To check');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string>(params.get('id') ?? '');
  const [act, setAct] = useState<{ type: Act; id: string }>({ type: '', id: '' });
  const [sfReject, setSfReject] = useState('');
  const [sfApprove, setSfApprove] = useState('');
  const list = state.listings.filter((l) => inTab(l, tab) && (l.name + l.category + companyName(state, l.supplierId)).toLowerCase().includes(q.toLowerCase()));
  const target = state.listings.find((l) => l.id === act.id);
  const detail = state.listings.find((l) => l.id === open);

  const mutate = (id: string, fn: (l: Listing) => void, history: string, toast: string, tone: 'success' | 'warning' | 'info' = 'success') => {
    const l = state.listings.find((x) => x.id === id)!;
    update(
      (s) => {
        const x = s.listings.find((y) => y.id === id)!;
        fn(x);
        s.companies.find((c) => c.id === x.supplierId)?.timeline.push({ time: stamp(), text: `${x.name}: ${history}` });
      },
      { history: `${l.name} (${companyName(state, l.supplierId)}): ${history}`, area: 'Listings', toast, tone, notify: { text: `${l.name}: ${history}`, link: `/listings?id=${id}` } },
    );
  };

  const actions = (l: Listing) => (
    <div className="row wrap gap-8">
      <button className="btn btn-sm btn-ghost" onClick={() => setOpen(l.id)}>
        View
      </button>
      {l.status === 'Under review' && (
        <>
          <button className="btn btn-sm btn-secondary" onClick={() => setAct({ type: 'fix', id: l.id })}>
            Ask to fix
          </button>
          <button className="btn btn-sm btn-primary" onClick={() => setAct({ type: 'approve', id: l.id })}>
            {l.flag === 'Changed' ? 'Approve change' : 'Approve and publish'}
          </button>
        </>
      )}
      {l.flag === 'Reported' && l.status === 'Published' && (
        <button className="btn btn-sm btn-secondary" onClick={() => setAct({ type: 'dismiss', id: l.id })}>
          Keep listing
        </button>
      )}
      {(l.status === 'Published' || l.status === 'Changes requested') && (
        <button className="btn btn-sm btn-danger" onClick={() => setAct({ type: 'down', id: l.id })}>
          Take down
        </button>
      )}
      {l.status === 'Taken down' && (
        <button className="btn btn-sm btn-secondary" onClick={() => setAct({ type: 'restore', id: l.id })} disabled={l.reason === 'Supplier suspended'} title={l.reason === 'Supplier suspended' ? 'Reinstate the supplier first' : ''}>
          Restore
        </button>
      )}
    </div>
  );

  return (
    <>
      <PageHead title="Keep listings honest and safe" text="Check new listings before they go live, check big changes (for example a price drop that looks like a typing mistake), and act on listings that were reported." />
      <section className="card">
        <div className="row between wrap">
          <Tabs
            tabs={TABS}
            value={tab}
            onChange={setTab}
            counts={Object.fromEntries(TABS.map((t) => [t, t === 'Storefront changes' ? storefrontQueue(state).length : state.listings.filter((l) => inTab(l, t)).length]))}
          />
          {tab !== 'Storefront changes' && <SearchBox value={q} onChange={setQ} placeholder="Machine, category or supplier" />}
        </div>

        {tab === 'Storefront changes' ? (
          <>
            <div className="banner info small">Suppliers can change their storefront text freely. A new business name, phone or email waits for our check so contractors are not misled.</div>
            {state.storefrontChanges.length === 0 && <Empty title="No storefront changes" />}
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Supplier</th>
                    <th>What changed</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Asked</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {state.storefrontChanges.map((c) => (
                    <tr key={c.id}>
                      <td className="strong">
                        <Link to={`/companies/${c.supplierId}`}>{companyName(state, c.supplierId)}</Link>
                      </td>
                      <td>{c.field}</td>
                      <td className="small muted">{c.from}</td>
                      <td className="small strong">{c.to}</td>
                      <td className="small">{fmtStamp(c.at)}</td>
                      <td>
                        <Badge>{c.status}</Badge>
                        {c.reason && <div className="tiny muted">{c.reason}</div>}
                      </td>
                      <td>
                        {c.status === 'Waiting' && (
                          <div className="row gap-8">
                            <button className="btn btn-sm btn-secondary" onClick={() => setSfReject(c.id)}>
                              Reject
                            </button>
                            <button className="btn btn-sm btn-primary" onClick={() => setSfApprove(c.id)}>
                              Approve
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : list.length === 0 ? (
          <Empty title="Nothing to check here" text="New, changed and reported listings will show up here." icon={<IconListCheck size={28} />} />
        ) : (
          <div className="col gap-16">
            {list.map((l) => (
              <div key={l.id} className="doc-row">
                <div className="row top wrap">
                  <img src={img(l.photo)} alt={l.name} style={{ width: 120, height: 84, objectFit: 'cover', borderRadius: 12 }} />
                  <div className="grow col gap-4">
                    <div className="row wrap gap-8">
                      <b>{l.name}</b>
                      <Badge>{l.status}</Badge>
                      {l.flag && <Badge tone={l.flag === 'Reported' ? 'red' : 'orange'}>{l.flag}</Badge>}
                      {listingPaused(state, l) && <Badge tone="red">Bookings paused (document expired)</Badge>}
                    </div>
                    <div className="small muted">
                      {companyName(state, l.supplierId)} · {l.category} · {l.units} {l.units === 1 ? 'unit' : 'units'} · {money(l.daily)} a day · sent {shortDate(l.submitted)}
                    </div>
                    {l.flagNote && (
                      <div className="small" style={{ color: l.flag === 'Reported' ? 'var(--danger)' : 'var(--orange-ink)' }}>
                        <IconAlertTriangle size={14} style={{ verticalAlign: -2 }} /> {l.flagNote}
                      </div>
                    )}
                    {l.reason && <div className="small muted">Reason: {l.reason}</div>}
                  </div>
                  {actions(l)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {detail && (
        <Modal title={detail.name} sub={`${companyName(state, detail.supplierId)} · ${detail.id}`} onClose={() => setOpen('')} wide footer={<button className="btn btn-secondary" onClick={() => setOpen('')}>Close</button>}>
          <img src={img(detail.photo)} alt={detail.name} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 16 }} />
          <div className="grid g2" style={{ gap: 20 }}>
            <div className="col gap-0">
              <Line label="Status">
                <Badge>{detail.status}</Badge>
              </Line>
              <Line label="Category">{detail.category}</Line>
              <Line label="Units">{detail.units}</Line>
              <Line label="Daily rate">{money(detail.daily)}</Line>
              <Line label="Sent for review">{shortDate(detail.submitted)}</Line>
            </div>
            <div className="col gap-16">
              <div className="strong">Listing checks</div>
              {(() => {
                const cat = state.categories.find((c) => c.name === detail.category);
                const docs = state.docs.filter((d) => d.listingId === detail.id);
                return (
                  <>
                    <Check ok={!!detail.photo} label="At least one photo" />
                    <Check ok={detail.daily > 0} label="Daily price set" note={detail.flag === 'Changed' ? detail.flagNote : undefined} />
                    <Check ok={!!cat?.active} label="Category is active" note={cat ? cat.name : 'Unknown category'} />
                    {(cat?.docs ?? []).map((name) => {
                      const d = docs.find((x) => x.name === name);
                      return <Check key={name} ok={!!d && (d.status === 'Accepted' || d.status === 'Expiring soon')} label={name} note={d ? `${d.status} · ${d.file}` : 'Not uploaded'} />;
                    })}
                  </>
                );
              })()}
            </div>
          </div>
          {state.docs.filter((d) => d.listingId === detail.id).length > 0 && (
            <Link className="link" to="/compliance?tab=All" onClick={() => setOpen('')}>
              <IconFileText size={14} /> Open documents in Compliance
            </Link>
          )}
          <div className="divider" />
          {actions(detail)}
        </Modal>
      )}

      {act.type === 'approve' && target && (
        <ConfirmDialog
          title={target.flag === 'Changed' ? 'Approve this change?' : 'Approve and publish this listing?'}
          text={target.flag === 'Changed' ? `${target.flagNote} Contractors will see the new details right away.` : 'Contractors can find and book this machine right away.'}
          confirmLabel="Approve"
          onConfirm={() =>
            mutate(target.id, (x) => {
              x.status = 'Published';
              x.flag = undefined;
              x.flagNote = undefined;
              x.reason = undefined;
            }, 'approved and published', 'Listing is live')
          }
          onClose={() => setAct({ type: '', id: '' })}
        />
      )}
      {act.type === 'fix' && target && (
        <ReasonDialog
          title="Ask the supplier to fix this listing"
          text="The listing stays hidden until the supplier fixes it and sends it again."
          options={['Photos do not match the machine', 'Price looks wrong', 'Missing document', 'Wrong category', 'Description is not clear', 'Other']}
          confirmLabel="Send to supplier"
          onConfirm={(r) =>
            mutate(target.id, (x) => {
              x.status = 'Changes requested';
              x.reason = r;
            }, `changes requested: ${r}`, 'Sent back to the supplier', 'info')
          }
          onClose={() => setAct({ type: '', id: '' })}
        />
      )}
      {act.type === 'down' && target && (
        <ReasonDialog
          title="Take this listing down?"
          text="Contractors can no longer find or book it. Bookings already made are not affected. The supplier sees the reason."
          options={['Misleading photos or details', 'Duplicate listing', 'Safety concern', 'Not allowed on RigSetGo', 'Other']}
          confirmLabel="Take down"
          danger
          onConfirm={(r) =>
            mutate(target.id, (x) => {
              x.status = 'Taken down';
              x.reason = r;
              x.flag = undefined;
              x.flagNote = undefined;
            }, `taken down: ${r}`, 'Listing taken down', 'warning')
          }
          onClose={() => setAct({ type: '', id: '' })}
        />
      )}
      {act.type === 'restore' && target && (
        <ReasonDialog
          title="Restore this listing?"
          text="It goes live again and contractors can book it."
          label="Why are you restoring it?"
          confirmLabel="Restore listing"
          onConfirm={(r) =>
            mutate(target.id, (x) => {
              x.status = 'Published';
              x.reason = undefined;
            }, `restored: ${r}`, 'Listing restored')
          }
          onClose={() => setAct({ type: '', id: '' })}
        />
      )}
      {act.type === 'dismiss' && target && (
        <ReasonDialog
          title="Keep this listing live?"
          text="The report is closed. The person who reported it will be told."
          label="Why is the listing fine?"
          confirmLabel="Keep listing"
          onConfirm={(r) =>
            mutate(target.id, (x) => {
              x.flag = undefined;
              x.flagNote = undefined;
            }, `report closed, listing kept: ${r}`, 'Report closed. Listing stays live.', 'info')
          }
          onClose={() => setAct({ type: '', id: '' })}
        />
      )}
      {sfApprove &&
        (() => {
          const c = state.storefrontChanges.find((x) => x.id === sfApprove)!;
          return (
            <ConfirmDialog
              title={`Approve the new ${c.field.toLowerCase()}?`}
              text={`${companyName(state, c.supplierId)} will show “${c.to}” on their storefront and in emails to contractors.`}
              confirmLabel="Approve change"
              onConfirm={() =>
                update(
                  (s) => {
                    const x = s.storefrontChanges.find((y) => y.id === c.id)!;
                    x.status = 'Approved';
                    const co = s.companies.find((y) => y.id === c.supplierId)!;
                    if (c.field === 'Business name') co.name = c.to;
                    if (c.field === 'Phone') co.phone = c.to;
                    if (c.field === 'Email') co.email = c.to;
                    co.timeline.push({ time: stamp(), text: `${c.field} change approved by ${ME.name}` });
                  },
                  { history: `Approved ${c.field.toLowerCase()} change for ${companyName(state, c.supplierId)}: “${c.to}”`, area: 'Listings', toast: 'Storefront change approved' },
                )
              }
              onClose={() => setSfApprove('')}
            />
          );
        })()}
      {sfReject && (
        <ReasonDialog
          title="Reject this storefront change?"
          text="The old details stay. The supplier sees the reason."
          options={['Name does not match the registered business', 'Phone or email could not be checked', 'Other']}
          confirmLabel="Reject change"
          danger
          onConfirm={(r) => {
            const c = state.storefrontChanges.find((x) => x.id === sfReject)!;
            update(
              (s) => {
                const x = s.storefrontChanges.find((y) => y.id === c.id)!;
                x.status = 'Rejected';
                x.reason = r;
              },
              { history: `Rejected ${c.field.toLowerCase()} change for ${companyName(state, c.supplierId)}: ${r}`, area: 'Listings', toast: 'Storefront change rejected', tone: 'warning' },
            );
          }}
          onClose={() => setSfReject('')}
        />
      )}
    </>
  );
}
