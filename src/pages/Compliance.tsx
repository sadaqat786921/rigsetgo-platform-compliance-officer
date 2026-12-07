import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { IconShieldCheck, IconAlertTriangle, IconBell, IconUpload } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Badge, Empty, Pills, ReasonDialog, Tabs } from '../components/ui';
import { Kpi, PageHead, SearchBox } from '../components/kit';
import type { Doc } from '../data/types';
import { ME } from '../data/seed';
import { companyName, daysUntil, fmtDate, listingName, shortDate } from '../data/utils';
import { acceptDoc, rejectDoc, supplierUploads } from '../data/actions';
import { DocPreview } from './Verification';

type CTab = 'To review' | 'Expiring' | 'Rejected' | 'Accepted' | 'All';
const TABS: CTab[] = ['To review', 'Expiring', 'Rejected', 'Accepted', 'All'];
const inTab = (d: Doc, t: CTab) => (t === 'All' ? true : t === 'To review' ? d.status === 'Under review' : t === 'Expiring' ? d.status === 'Expiring soon' || d.status === 'Expired' : d.status === t);

export default function Compliance() {
  const { state, update } = useStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<CTab>((params.get('tab') as CTab) || 'To review');
  const [kind, setKind] = useState<'All documents' | 'Business' | 'Equipment'>('All documents');
  const [q, setQ] = useState('');
  const [reject, setReject] = useState<Doc | null>(null);
  const [preview, setPreview] = useState<Doc | null>(null);
  const list = state.docs
    .filter((d) => inTab(d, tab) && (kind === 'All documents' || (kind === 'Business' ? !d.listingId : !!d.listingId)) && (d.name + d.file + companyName(state, d.companyId) + (d.listingId ? listingName(state, d.listingId) : '')).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.expires.localeCompare(b.expires));
  const expired = state.docs.filter((d) => d.status === 'Expired' && d.listingId);
  const accept = (d: Doc) => {
    const restores = !!d.listingId && state.docs.filter((x) => x.listingId === d.listingId && x.status === 'Expired' && x.id !== d.id).length === 0;
    update((s) => acceptDoc(s, d.id, ME.name), {
      history: `Accepted ${d.name} for ${companyName(state, d.companyId)}${d.listingId ? ` (${listingName(state, d.listingId)})` : ''}`,
      area: 'Compliance',
      toast: d.listingId && restores ? 'Document accepted. Bookings are open again for this machine.' : 'Document accepted',
      notify: { text: `${d.name} accepted for ${companyName(state, d.companyId)}`, link: '/compliance?tab=Accepted' },
    });
  };
  return (
    <>
      <PageHead title="Business and equipment documents" text="Check every new document, follow expiry dates and remind suppliers early. A machine with an expired document cannot be booked until a new one is accepted." />
      <div className="grid g4">
        <Kpi label="Waiting for review" value={state.docs.filter((d) => d.status === 'Under review').length} warn={state.docs.some((d) => d.status === 'Under review')} onClick={() => setTab('To review')} />
        <Kpi label="Expiring in 30 days" value={state.docs.filter((d) => d.status === 'Expiring soon').length} onClick={() => setTab('Expiring')} />
        <Kpi label="Expired" value={state.docs.filter((d) => d.status === 'Expired').length} warn={state.docs.some((d) => d.status === 'Expired')} onClick={() => setTab('Expiring')} />
        <Kpi label="Rejected, waiting for a new copy" value={state.docs.filter((d) => d.status === 'Rejected').length} onClick={() => setTab('Rejected')} />
      </div>
      {expired.length > 0 && (
        <div className="banner danger">
          <IconAlertTriangle size={20} />
          <div className="grow">
            <b>Bookings paused:</b> {expired.map((d) => `${listingName(state, d.listingId!)} (${companyName(state, d.companyId)}) — ${d.name.toLowerCase()} expired ${shortDate(d.expires)}`).join('; ')}.
          </div>
        </div>
      )}
      <section className="card">
        <div className="row between wrap">
          <Tabs tabs={TABS} value={tab} onChange={setTab} counts={Object.fromEntries(TABS.map((t) => [t, state.docs.filter((d) => inTab(d, t)).length]))} />
          <div className="row">
            <Pills items={['All documents', 'Business', 'Equipment'] as const as unknown as ('All documents' | 'Business' | 'Equipment')[]} value={kind} onChange={setKind} />
            <SearchBox value={q} onChange={setQ} placeholder="Document or company" width={240} />
          </div>
        </div>
        {list.length === 0 ? (
          <Empty title={tab === 'To review' ? 'No documents waiting' : 'No documents here'} text="Try another tab or filter." icon={<IconShieldCheck size={28} />} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Company</th>
                  <th>For</th>
                  <th>Uploaded</th>
                  <th>Expires</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((d) => {
                  const left = daysUntil(d.expires);
                  return (
                    <tr key={d.id}>
                      <td>
                        <div className="strong">{d.name}</div>
                        <div className="tiny muted">{d.file}</div>
                        {d.reason && <div className="tiny" style={{ color: 'var(--danger)' }}>{d.reason}</div>}
                      </td>
                      <td className="small">
                        <Link to={`/companies/${d.companyId}`}>{companyName(state, d.companyId)}</Link>
                      </td>
                      <td className="small">{d.listingId ? listingName(state, d.listingId) : 'Business'}</td>
                      <td className="small">{shortDate(d.uploaded)}</td>
                      <td className="small">
                        {fmtDate(d.expires)}
                        <div className="tiny" style={{ color: left < 0 ? 'var(--danger)' : left <= 30 ? 'var(--orange-ink)' : 'var(--muted)' }}>
                          {left < 0 ? `${-left} days ago` : `in ${left} days`}
                        </div>
                      </td>
                      <td>
                        <Badge>{d.status}</Badge>
                        {d.reminded && <div className="tiny muted">Reminder sent</div>}
                      </td>
                      <td>
                        <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
                          <button className="btn btn-sm btn-ghost" onClick={() => setPreview(d)}>
                            View
                          </button>
                          {d.status === 'Under review' && (
                            <>
                              <button className="btn btn-sm btn-secondary" onClick={() => setReject(d)}>
                                Reject
                              </button>
                              <button className="btn btn-sm btn-primary" onClick={() => accept(d)}>
                                Accept
                              </button>
                            </>
                          )}
                          {(d.status === 'Expiring soon' || d.status === 'Expired' || d.status === 'Rejected') && (
                            <>
                              <button
                                className="btn btn-sm btn-secondary"
                                disabled={d.reminded}
                                onClick={() =>
                                  update(
                                    (s) => {
                                      s.docs.find((x) => x.id === d.id)!.reminded = true;
                                    },
                                    { history: `Sent a reminder to ${companyName(state, d.companyId)} about ${d.name}`, area: 'Compliance', toast: 'Reminder sent by email and in-app', tone: 'info' },
                                  )
                                }
                              >
                                <IconBell size={16} /> {d.reminded ? 'Reminded' : 'Send reminder'}
                              </button>
                              <button className="btn btn-sm btn-ghost" onClick={() => update((s) => supplierUploads(s, d), { toast: 'Demo: the supplier uploaded a new copy. It is waiting for review.', tone: 'info' })}>
                                <IconUpload size={16} /> Demo: new upload
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {preview && <DocPreview doc={preview} onClose={() => setPreview(null)} />}
      {reject && (
        <ReasonDialog
          title={`Reject ${reject.name}?`}
          text="The supplier sees the reason and can upload a new copy."
          options={['Expired', 'Hard to read', 'Wrong document', 'Name does not match the business', 'Coverage too low', 'Other']}
          confirmLabel="Reject document"
          danger
          onConfirm={(r) => update((s) => rejectDoc(s, reject.id, r, ME.name), { history: `Rejected ${reject.name} for ${companyName(state, reject.companyId)}: ${r}`, area: 'Compliance', toast: 'Document rejected. The supplier has been told.', tone: 'warning' })}
          onClose={() => setReject(null)}
        />
      )}
    </>
  );
}
