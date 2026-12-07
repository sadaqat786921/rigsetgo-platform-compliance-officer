import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { IconArrowLeft, IconRosetteDiscountCheck, IconFileText, IconDownload, IconInfoCircle, IconUpload } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Avatar, Badge, ConfirmDialog, Empty, Modal, ReasonDialog, Tabs } from '../components/ui';
import { Check, Line, PageHead, SearchBox, Timeline } from '../components/kit';
import type { Company, Doc } from '../data/types';
import { ME } from '../data/seed';
import { fmtDate, shortDate } from '../data/utils';
import { adminOf, suppliers, verificationChecks } from '../data/rules';
import { acceptDoc, rejectDoc, setCompanyStatus, supplierUploads } from '../data/actions';
import { downloadText } from '../data/rules';

type VTab = 'Waiting' | 'Approved' | 'Suspended' | 'Rejected' | 'All';
const TABS: VTab[] = ['Waiting', 'Approved', 'Suspended', 'Rejected', 'All'];
const inTab = (c: Company, t: VTab) => (t === 'All' ? true : t === 'Waiting' ? c.status === 'Pending' || c.status === 'Needs information' : c.status === t);

export function VerificationList() {
  const { state } = useStore();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<VTab>((params.get('tab') as VTab) || 'Waiting');
  const [q, setQ] = useState('');
  const all = suppliers(state);
  const list = all.filter((c) => inTab(c, tab) && (c.name + c.legalName + c.ein).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHead title="Check every new supplier before they can rent out equipment" text="A supplier gets the Verified badge and can publish listings only after their business details, documents and payout account are checked." />
      <section className="card">
        <div className="row between wrap">
          <Tabs tabs={TABS} value={tab} onChange={setTab} counts={Object.fromEntries(TABS.map((t) => [t, all.filter((c) => inTab(c, t)).length]))} />
          <SearchBox value={q} onChange={setQ} placeholder="Company name or EIN" />
        </div>
        {list.length === 0 ? (
          <Empty title={tab === 'Waiting' ? 'No suppliers are waiting' : 'No suppliers here'} text={tab === 'Waiting' ? 'Every application has been checked. New ones will show up here.' : 'Try another tab or search.'} icon={<IconRosetteDiscountCheck size={28} />} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Admin</th>
                  <th>Submitted</th>
                  <th>Checks done</th>
                  <th>Payout account</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {list.map((c) => {
                  const checks = verificationChecks(state, c);
                  const done = checks.filter((x) => x.ok).length;
                  const admin = adminOf(state, c.id);
                  return (
                    <tr key={c.id} className="click" onClick={() => nav(`/verification/${c.id}`)}>
                      <td>
                        <div className="row">
                          <Avatar name={c.name} size="sm" />
                          <div>
                            <div className="strong">{c.name}</div>
                            <div className="tiny muted">EIN {c.ein}</div>
                          </div>
                        </div>
                      </td>
                      <td className="small">{admin ? admin.name : '—'}</td>
                      <td className="small">{c.submittedOn ? shortDate(c.submittedOn) : c.verifiedOn ? `Verified ${shortDate(c.verifiedOn)}` : '—'}</td>
                      <td>
                        <Badge tone={done === checks.length ? 'green' : 'orange'}>
                          {done} of {checks.length}
                        </Badge>
                      </td>
                      <td className="small">{c.payout ? `${c.payout.provider} · ${c.payout.status}` : 'Not connected'}</td>
                      <td>
                        <Badge tone={c.status === 'Needs information' ? 'orange' : undefined}>{c.status}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

export function DocPreview({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  return (
    <Modal
      title={doc.name}
      sub={doc.file}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={() => downloadText(doc.file.replace('.pdf', '.txt'), `${doc.name}\nFile: ${doc.file}\nUploaded: ${doc.uploaded}\nExpires: ${doc.expires}\nStatus: ${doc.status}\n(Demo copy)`)}>
            <IconDownload size={18} /> Download
          </button>
          <button className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      <div style={{ background: 'var(--bg)', borderRadius: 14, height: 260, display: 'grid', placeItems: 'center' }}>
        <div className="col" style={{ alignItems: 'center' }}>
          <IconFileText size={56} color="var(--navy)" />
          <div className="strong">{doc.file}</div>
          <div className="tiny muted">Document preview (demo)</div>
        </div>
      </div>
      <Line label="Uploaded">{fmtDate(doc.uploaded)}</Line>
      <Line label="Expires">{fmtDate(doc.expires)}</Line>
      <Line label="Status">
        <Badge>{doc.status}</Badge>
      </Line>
      {doc.reason && <div className="banner danger small">Reason: {doc.reason}</div>}
    </Modal>
  );
}

export function VerificationDetail() {
  const { id } = useParams();
  const { state, update } = useStore();
  const nav = useNavigate();
  const [modal, setModal] = useState<'' | 'approve' | 'info' | 'reject' | 'reopen'>('');
  const [rejectDocId, setRejectDocId] = useState('');
  const [preview, setPreview] = useState<Doc | null>(null);
  const c = state.companies.find((x) => x.id === id && x.type === 'supplier');
  if (!c) return <Empty title="Supplier not found" action={<Link className="btn btn-secondary" to="/verification">Back to verification</Link>} />;
  const checks = verificationChecks(state, c);
  const allOk = checks.every((x) => x.ok);
  const docs = state.docs.filter((d) => d.companyId === c.id && !d.listingId);
  const users = state.users.filter((u) => u.companyId === c.id);
  const waiting = c.status === 'Pending' || c.status === 'Needs information';

  const setStatus = (status: Company['status'], reason: string, text: string, toast: string, tone: 'success' | 'warning' | 'info' = 'success') =>
    update((s) => setCompanyStatus(s, c.id, status, reason, ME.name), { history: `${text} ${c.name}${reason ? `: ${reason}` : ''}`, area: 'Verification', toast, tone, notify: { text: `${c.name}: ${status}`, link: `/verification/${c.id}` } });

  return (
    <>
      <button className="back" onClick={() => nav('/verification')}>
        <IconArrowLeft size={16} /> All suppliers
      </button>
      <div className="page-head">
        <div className="row">
          <Avatar name={c.name} size="lg" />
          <div>
            <h2 style={{ fontSize: 24 }}>{c.name}</h2>
            <div className="row gap-8" style={{ marginTop: 4 }}>
              <Badge tone={c.status === 'Needs information' ? 'orange' : undefined}>{c.status}</Badge>
              {c.status === 'Approved' && (
                <Badge tone="navy">
                  <IconRosetteDiscountCheck size={14} /> Verified
                </Badge>
              )}
              <span className="muted small">{c.submittedOn ? `Submitted ${fmtDate(c.submittedOn)}` : `Joined ${fmtDate(c.joined)}`}</span>
            </div>
          </div>
        </div>
        <div className="row wrap">
          <Link className="btn btn-secondary" to={`/companies/${c.id}`}>
            Company and people
          </Link>
          {waiting && (
            <>
              <button className="btn btn-secondary" onClick={() => setModal('info')}>
                Ask for more information
              </button>
              <button className="btn btn-danger" onClick={() => setModal('reject')}>
                Reject
              </button>
              <button className="btn btn-primary" disabled={!allOk} title={allOk ? '' : 'Finish every check first'} onClick={() => setModal('approve')}>
                Approve supplier
              </button>
            </>
          )}
          {(c.status === 'Approved' || c.status === 'Suspended') && (
            <span className="tiny muted" style={{ maxWidth: 240 }}>
              {c.status === 'Approved' ? 'Suspending' : 'Reinstating'} a supplier is decided by {ME.admin} (Super Admin).
            </span>
          )}
          {c.status === 'Rejected' && (
            <button className="btn btn-secondary" onClick={() => setModal('reopen')}>
              Reopen application
            </button>
          )}
        </div>
      </div>

      {c.statusReason && (
        <div className={`banner ${c.status === 'Needs information' ? 'warning' : 'danger'}`}>
          <IconInfoCircle size={20} />
          <div className="grow">
            <b>{c.status === 'Needs information' ? 'We asked the supplier for:' : 'Reason:'}</b> {c.statusReason}
          </div>
          {c.status === 'Needs information' && (
            <button
              className="btn btn-sm btn-secondary"
              onClick={() =>
                update(
                  (s) => {
                    s.docs.filter((d) => d.companyId === c.id && d.status === 'Rejected').forEach((d) => supplierUploads(s, d));
                    const x = s.companies.find((y) => y.id === c.id)!;
                    x.status = 'Pending';
                    x.statusReason = undefined;
                    x.timeline.push({ time: `2026-11-20 ${new Date().toTimeString().slice(0, 5)}`, text: 'Supplier sent the missing information' });
                  },
                  { toast: 'The supplier sent the missing information. It is ready to check again.', tone: 'info', notify: { text: `${c.name} sent the missing information`, link: `/verification/${c.id}` } },
                )
              }
            >
              Demo: supplier sends it
            </button>
          )}
        </div>
      )}
      {waiting && !allOk && <div className="banner info small">Approve becomes available when every check below is done. Accept or reject each document first.</div>}

      <div className="grid g-wide">
        <div className="col gap-24">
          <section className="card">
            <div className="card-head">
              <h3>Checks before approval</h3>
              <Badge tone={allOk ? 'green' : 'orange'}>
                {checks.filter((x) => x.ok).length} of {checks.length} done
              </Badge>
            </div>
            <div className="col gap-16">
              {checks.map((x) => (
                <Check key={x.label} ok={x.ok} label={x.label} note={x.note} />
              ))}
            </div>
          </section>
          <section className="card">
            <div className="card-head">
              <h3>Business documents</h3>
            </div>
            {docs.length === 0 && <div className="muted small">No documents uploaded yet.</div>}
            {docs.map((d) => (
              <div key={d.id} className="doc-row">
                <div className="row between wrap">
                  <div className="row">
                    <IconFileText size={22} color="var(--navy)" />
                    <div>
                      <div className="strong">{d.name}</div>
                      <div className="tiny muted">
                        {d.file} · uploaded {shortDate(d.uploaded)} · expires {fmtDate(d.expires)}
                      </div>
                    </div>
                  </div>
                  <div className="row gap-8">
                    <Badge>{d.status}</Badge>
                    <button className="btn btn-sm btn-ghost" onClick={() => setPreview(d)}>
                      View
                    </button>
                    {d.status === 'Under review' && (
                      <>
                        <button className="btn btn-sm btn-secondary" onClick={() => setRejectDocId(d.id)}>
                          Reject
                        </button>
                        <button className="btn btn-sm btn-primary" onClick={() => update((s) => acceptDoc(s, d.id, ME.name), { history: `Accepted ${d.name} for ${c.name}`, area: 'Verification', toast: `${d.name} accepted` })}>
                          Accept
                        </button>
                      </>
                    )}
                    {d.status === 'Rejected' && (
                      <button className="btn btn-sm btn-secondary" onClick={() => update((s) => supplierUploads(s, d), { toast: 'Demo: the supplier uploaded a new copy', tone: 'info' })}>
                        <IconUpload size={16} /> Demo: new upload
                      </button>
                    )}
                  </div>
                </div>
                {d.reason && <div className="tiny" style={{ color: 'var(--danger)' }}>Reason given: {d.reason}</div>}
              </div>
            ))}
          </section>
        </div>
        <div className="col gap-24">
          <section className="card">
            <div className="card-head">
              <h3>Business details</h3>
            </div>
            <div className="col gap-0">
              <Line label="Legal name">{c.legalName}</Line>
              <Line label="EIN">{c.ein}</Line>
              <Line label="Address">{c.address}</Line>
              <Line label="Phone">{c.phone}</Line>
              <Line label="Email">{c.email}</Line>
              <Line label="Service areas">{c.serviceAreas?.join(', ') ?? '—'}</Line>
              <Line label="Payout account">{c.payout ? `${c.payout.provider} · ${c.payout.bank} ····${c.payout.last4}` : 'Not connected'}</Line>
              <Line label="Payout status">
                <Badge>{c.payout?.status ?? 'Not connected'}</Badge>
              </Line>
            </div>
          </section>
          <section className="card">
            <div className="card-head">
              <h3>People</h3>
            </div>
            {users.map((u) => (
              <div key={u.id} className="row">
                <Avatar name={u.name} size="sm" />
                <div className="grow">
                  <div className="small strong">{u.name}</div>
                  <div className="tiny muted">
                    {u.role} · {u.email}
                  </div>
                </div>
                <Badge>{u.status}</Badge>
              </div>
            ))}
          </section>
          <section className="card">
            <div className="card-head">
              <h3>History</h3>
            </div>
            <Timeline items={c.timeline} />
          </section>
        </div>
      </div>

      {preview && <DocPreview doc={preview} onClose={() => setPreview(null)} />}
      {rejectDocId && (
        <ReasonDialog
          title="Reject this document?"
          text="The supplier will see the reason and can upload a new one."
          options={['Expired', 'Hard to read', 'Wrong document', 'Name does not match the business', 'Other']}
          confirmLabel="Reject document"
          danger
          onConfirm={(r) => {
            const d = state.docs.find((x) => x.id === rejectDocId)!;
            update((s) => rejectDoc(s, rejectDocId, r, ME.name), { history: `Rejected ${d.name} for ${c.name}: ${r}`, area: 'Verification', toast: 'Document rejected. The supplier has been told.', tone: 'warning' });
          }}
          onClose={() => setRejectDocId('')}
        />
      )}
      {modal === 'approve' && (
        <ConfirmDialog
          title={`Approve ${c.name}?`}
          text="The supplier gets the Verified badge, can publish listings and receive bookings. They will get an email right away."
          confirmLabel="Approve supplier"
          onConfirm={() => setStatus('Approved', '', 'Approved', `${c.name} is approved and verified`)}
          onClose={() => setModal('')}
        />
      )}
      {modal === 'info' && (
        <ReasonDialog
          title="Ask for more information"
          text="Tell the supplier exactly what is missing. They will get an email and can fix it from their sign-up."
          label="What do they need to send?"
          confirmLabel="Send request"
          onConfirm={(r) => setStatus('Needs information', r, 'Asked for more information from', 'Request sent to the supplier', 'info')}
          onClose={() => setModal('')}
        />
      )}
      {modal === 'reject' && (
        <ReasonDialog
          title={`Reject ${c.name}?`}
          text="The supplier cannot rent out equipment on RigSetGo. They will see the reason."
          options={['Business could not be verified', 'Documents are not valid', 'Not in our service area', 'Other']}
          confirmLabel="Reject application"
          danger
          onConfirm={(r) => setStatus('Rejected', r, 'Rejected', 'Application rejected', 'warning')}
          onClose={() => setModal('')}
        />
      )}
      {modal === 'reopen' && (
        <ReasonDialog
          title="Reopen this application?"
          text="The application goes back to the waiting list so it can be checked again."
          label="Why are you reopening it?"
          confirmLabel="Reopen"
          onConfirm={(r) => setStatus('Pending', r, 'Reopened application of', 'Application reopened', 'info')}
          onClose={() => setModal('')}
        />
      )}
    </>
  );
}
