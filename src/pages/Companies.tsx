import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { IconArrowLeft, IconBuildingCommunity, IconInfoCircle, IconKey, IconShieldLock, IconUserOff, IconUserCheck, IconDownload } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Avatar, Badge, ConfirmDialog, Empty, ReasonDialog, Tabs } from '../components/ui';
import { Line, PageHead, SearchBox, Timeline } from '../components/kit';
import type { Company, User } from '../data/types';
import { ME } from '../data/seed';
import { companyName, fmtDate, listingName, money, shortDate } from '../data/utils';
import { contractors, downloadCsv, split, suppliers } from '../data/rules';
import { setCompanyStatus } from '../data/actions';

type CTab = 'Suppliers' | 'Contractors' | 'People';
const TABS: CTab[] = ['Suppliers', 'Contractors', 'People'];

export function CompanyList() {
  const { state } = useStore();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<CTab>((params.get('tab') as CTab) || 'Suppliers');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const s = q.toLowerCase();
  const companies = (tab === 'Suppliers' ? suppliers(state) : contractors(state)).filter((c) => (c.name + c.legalName + c.email + c.ein).toLowerCase().includes(s) && (status === 'All' || c.status === status));
  const people = state.users.filter((u) => u.companyId !== null && (u.name + u.email + u.role + companyName(state, u.companyId)).toLowerCase().includes(s) && (status === 'All' || u.status === status));
  const statuses = tab === 'Suppliers' ? ['All', 'Approved', 'Pending', 'Needs information', 'Suspended', 'Rejected'] : tab === 'Contractors' ? ['All', 'Active', 'Suspended'] : ['All', 'Active', 'Invited', 'Suspended'];
  return (
    <>
      <PageHead
        title="Every company and person on RigSetGo"
        text="Look up any supplier or contractor: their details, people, bookings, listings and documents. Suspending a company or person is decided by Nick (Super Admin)."
        actions={
          <button
            className="btn btn-secondary"
            onClick={() =>
              tab === 'People'
                ? downloadCsv('rigsetgo-people.csv', [['Name', 'Email', 'Company', 'Role', 'Status', 'Security code'], ...people.map((u) => [u.name, u.email, companyName(state, u.companyId), u.role, u.status, u.mfa ? 'On' : 'Not set up'])])
                : downloadCsv(`rigsetgo-${tab.toLowerCase()}.csv`, [['Company', 'Legal name', 'EIN', 'Email', 'Phone', 'Status', 'Joined'], ...companies.map((c) => [c.name, c.legalName, c.ein, c.email, c.phone, c.status, c.joined])])
            }
          >
            <IconDownload size={18} /> Download CSV
          </button>
        }
      />
      <section className="card">
        <div className="row between wrap">
          <Tabs
            tabs={TABS}
            value={tab}
            onChange={(t) => {
              setTab(t);
              setStatus('All');
            }}
            counts={{ Suppliers: suppliers(state).length, Contractors: contractors(state).length, People: state.users.filter((u) => u.companyId).length }}
          />
          <div className="row">
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" style={{ width: 190 }}>
              {statuses.map((x) => (
                <option key={x}>{x === 'All' ? 'All statuses' : x}</option>
              ))}
            </select>
            <SearchBox value={q} onChange={setQ} placeholder={tab === 'People' ? 'Name, email or company' : 'Company, email or EIN'} />
          </div>
        </div>
        {tab !== 'People' ? (
          companies.length === 0 ? (
            <Empty title="No companies found" text="Try another search or status." icon={<IconBuildingCommunity size={28} />} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>People</th>
                    <th>Bookings</th>
                    <th>{tab === 'Suppliers' ? 'Listings' : 'Payment'}</th>
                    <th>Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => {
                    const bks = state.bookings.filter((b) => b.supplierId === c.id || b.contractorId === c.id);
                    const credit = state.creditAccounts.find((a) => a.contractorId === c.id);
                    return (
                      <tr key={c.id} className="click" onClick={() => nav(`/companies/${c.id}`)}>
                        <td>
                          <div className="row">
                            <Avatar name={c.name} size="sm" />
                            <div>
                              <div className="strong">{c.name}</div>
                              <div className="tiny muted">{c.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{state.users.filter((u) => u.companyId === c.id).length}</td>
                        <td>{bks.length}</td>
                        <td className="small">{tab === 'Suppliers' ? state.listings.filter((l) => l.supplierId === c.id && l.status === 'Published').length + ' published' : credit ? `Card, ACH and credit (${credit.terms})` : 'Card and ACH'}</td>
                        <td className="small">{shortDate(c.joined)}</td>
                        <td>
                          <Badge tone={c.status === 'Needs information' ? 'orange' : undefined}>{c.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : people.length === 0 ? (
          <Empty title="No people found" text="Try another search or status." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Security code</th>
                  <th>Last active</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {people.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="row">
                        <Avatar name={u.name} size="sm" />
                        <div>
                          <div className="strong">{u.name}</div>
                          <div className="tiny muted">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="small">
                      <Link to={`/companies/${u.companyId}`}>{companyName(state, u.companyId)}</Link>
                    </td>
                    <td className="small">{u.role}</td>
                    <td>{u.mfa ? <Badge tone="green">On</Badge> : <Badge tone="orange">Not set up</Badge>}</td>
                    <td className="small muted">{u.lastActive}</td>
                    <td>
                      <Badge>{u.status}</Badge>
                    </td>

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

export function CompanyDetail() {
  const { id } = useParams();
  const { state, update } = useStore();
  const nav = useNavigate();
  const c = state.companies.find((x) => x.id === id);
  if (!c) return <Empty title="Company not found" action={<Link className="btn btn-secondary" to="/companies">Back to companies</Link>} />;
  const isSupplier = c.type === 'supplier';
  const users = state.users.filter((u) => u.companyId === c.id);
  const bookings = state.bookings.filter((b) => b.supplierId === c.id || b.contractorId === c.id);
  const docs = state.docs.filter((d) => d.companyId === c.id);
  const listings = state.listings.filter((l) => l.supplierId === c.id);
  const credit = state.creditAccounts.find((a) => a.contractorId === c.id);
  const canSuspend = c.status === 'Approved' || c.status === 'Active';
  const value = bookings.filter((b) => b.status !== 'Cancelled').reduce((a, b) => a + split(state, b).total, 0);

  return (
    <>
      <button className="back" onClick={() => nav(`/companies${isSupplier ? '' : '?tab=Contractors'}`)}>
        <IconArrowLeft size={16} /> All companies
      </button>
      <div className="page-head">
        <div className="row">
          <Avatar name={c.name} size="lg" />
          <div>
            <h2 style={{ fontSize: 24 }}>{c.name}</h2>
            <div className="row gap-8" style={{ marginTop: 4 }}>
              <Badge tone="navy">{isSupplier ? 'Supplier' : 'Contractor'}</Badge>
              <Badge tone={c.status === 'Needs information' ? 'orange' : undefined}>{c.status}</Badge>
              <span className="muted small">Joined {fmtDate(c.joined)}</span>
            </div>
          </div>
        </div>
        <div className="row wrap">
          {isSupplier && (
            <Link className="btn btn-secondary" to={`/verification/${c.id}`}>
              Verification
            </Link>
          )}
          {canSuspend && <span className="tiny muted" style={{ maxWidth: 220 }}>Suspending a company is decided by {ME.admin} (Super Admin).</span>}
        </div>
      </div>
      {c.statusReason && (
        <div className={`banner ${c.status === 'Needs information' ? 'warning' : 'danger'}`}>
          <IconInfoCircle size={20} />
          <div className="grow">
            <b>Reason:</b> {c.statusReason}
          </div>
        </div>
      )}

      <div className="grid g-wide">
        <div className="col gap-24">
          <section className="card">
            <div className="card-head">
              <div>
                <h3>People ({users.length})</h3>
                <div className="sub">Each person has one role in this company. The company admin manages roles.</div>
              </div>
            </div>
            {users.length === 0 && <div className="muted small">No people yet.</div>}
            <div className="col gap-0">
              {users.map((u) => (
                <div key={u.id} className="person-row">
                  <Avatar name={u.name} size="sm" />
                  <div className="grow col gap-4">
                    <div className="row between top">
                      <div>
                        <div className="strong">{u.name}</div>
                        <div className="small muted">{u.role}</div>
                      </div>
                      <Badge>{u.status}</Badge>
                    </div>
                    <div className="tiny muted">
                      {u.email} · Last active {u.lastActive} · Security code {u.mfa ? 'on' : 'not set up'}
                      {u.statusReason ? ` · ${u.statusReason}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="card">
            <div className="card-head">
              <h3>Bookings ({bookings.length})</h3>
              <span className="sub">{money(value)} in total</span>
            </div>
            {bookings.length === 0 ? (
              <div className="muted small">No bookings yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>{isSupplier ? 'Contractor' : 'Supplier'}</th>
                      <th>Equipment</th>
                      <th>Dates</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="strong">{b.id}</td>
                        <td className="small">{companyName(state, isSupplier ? b.contractorId : b.supplierId)}</td>
                        <td className="small">{listingName(state, b.listingId)}</td>
                        <td className="small">
                          {shortDate(b.start)} – {shortDate(b.end)}
                        </td>
                        <td>
                          <Badge>{b.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          {isSupplier && (
            <section className="card">
              <div className="card-head">
                <h3>Listings ({listings.length})</h3>
                <Link className="link" to="/listings?tab=All">
                  Listings moderation
                </Link>
              </div>
              {listings.length === 0 && <div className="muted small">No listings yet.</div>}
              {listings.map((l) => (
                <div key={l.id} className="row between">
                  <span className="small">
                    {l.name} <span className="muted">· {l.category}</span>
                  </span>
                  <Badge>{l.status}</Badge>
                </div>
              ))}
            </section>
          )}
        </div>
        <div className="col gap-24">
          <section className="card">
            <div className="card-head">
              <h3>Company details</h3>
            </div>
            <div className="col gap-0">
              <Line label="Legal name">{c.legalName}</Line>
              <Line label="EIN">{c.ein}</Line>
              <Line label="Address">{c.address}</Line>
              <Line label="Phone">{c.phone}</Line>
              <Line label="Email">{c.email}</Line>
              {isSupplier && <Line label="Rating">{c.rating ? `${c.rating} / 5` : 'No reviews yet'}</Line>}
              {isSupplier && <Line label="Payout account">{c.payout ? `${c.payout.provider} · ····${c.payout.last4}` : 'Not connected'}</Line>}
              {!isSupplier && <Line label="Company credit">{credit ? `${credit.terms} · ${money(credit.limit)} · ${credit.status}` : 'Not set up'}</Line>}
            </div>
          </section>
          <section className="card">
            <div className="card-head">
              <h3>Documents</h3>
              <Link className="link" to="/compliance?tab=All">
                Compliance
              </Link>
            </div>
            {docs.length === 0 && <div className="muted small">No documents.</div>}
            {docs.map((d) => (
              <div key={d.id} className="row between">
                <span className="small">
                  {d.name}
                  {d.listingId ? <span className="muted"> · {listingName(state, d.listingId)}</span> : ''}
                </span>
                <Badge>{d.status}</Badge>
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

    </>
  );
}
