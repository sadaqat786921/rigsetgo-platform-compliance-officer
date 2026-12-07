import { useCallback, useMemo, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  IconLayoutGrid, IconRosetteDiscountCheck, IconBuildingCommunity, IconListCheck, IconCategory, IconClipboardList, IconTruckDelivery,
  IconMessageCircle, IconShieldCheck, IconStar, IconCreditCard, IconBuildingBank, IconReceipt2, IconPercentage, IconChartBar, IconUsers,
  IconHistory, IconAdjustmentsHorizontal, IconSearch, IconBell, IconChevronDown, IconLogout, IconRefresh, IconHelpCircle, IconUserCircle,
  IconChecks, IconRoute,
} from '@tabler/icons-react';
import { useStore } from '../store/store';
import { ConfirmDialog, Modal, useOutside } from './ui';
import { ME } from '../data/seed';
import { companyName, listingName } from '../data/utils';
import { ROUTES, sectionCounts, waitingVerification, docsToReview, listingQueue, storefrontQueue } from '../data/rules';

/** The Compliance Officer's sections, grouped like the Platform portal. */
const AGENT_GROUPS = [
  { group: 'Overview', items: ['Dashboard'] },
  { group: 'Marketplace', items: ['Supplier Verification', 'Companies & Users', 'Listings Moderation', 'Categories & Catalog'] },
  { group: 'Operations', items: ['Compliance Documents', 'Reviews Moderation'] },
  { group: 'Administration', items: ['Audit History'] },
];
import { img } from '../data/images';

const ICONS: Record<string, typeof IconLayoutGrid> = {
  Dashboard: IconLayoutGrid,
  'Supplier Verification': IconRosetteDiscountCheck,
  'Companies & Users': IconBuildingCommunity,
  'Listings Moderation': IconListCheck,
  'Categories & Catalog': IconCategory,
  'Bookings Oversight': IconClipboardList,
  'Deliveries & Tracking': IconTruckDelivery,
  'Support & Disputes': IconMessageCircle,
  'Compliance Documents': IconShieldCheck,
  'Reviews Moderation': IconStar,
  'Payments & Refunds': IconCreditCard,
  'Payouts & Reconciliation': IconBuildingBank,
  'Credit & Collections': IconReceipt2,
  'Fees & Policies': IconPercentage,
  'Reports & Exports': IconChartBar,
  'Staff & Roles': IconUsers,
  'Audit History': IconHistory,
  'Platform Settings': IconAdjustmentsHorizontal,
};

/** Short sidebar labels so every item fits on one line. Page titles keep the full name. */
const SHORT: Record<string, string> = {
  'Supplier Verification': 'Verification',
  'Companies & Users': 'Companies',
  'Listings Moderation': 'Listings',
  'Categories & Catalog': 'Catalog',
  'Bookings Oversight': 'Bookings',
  'Deliveries & Tracking': 'Deliveries',
  'Support & Disputes': 'Support',
  'Compliance Documents': 'Documents',
  'Reviews Moderation': 'Reviews',
  'Payments & Refunds': 'Payments',
  'Payouts & Reconciliation': 'Payouts',
  'Credit & Collections': 'Credit',
  'Fees & Policies': 'Fees & Policies',
  'Reports & Exports': 'Reports',
  'Staff & Roles': 'Staff & Roles',
  'Audit History': 'Audit History',
  'Platform Settings': 'Settings',
};

const SUBTITLES: Record<string, string> = {
  verification: 'New suppliers waiting for a check',
  companies: 'Every supplier, contractor and person',
  listings: 'New, changed and reported equipment',
  catalog: 'Equipment types, documents and details',
  bookings: 'Every rental on RigSetGo',
  deliveries: 'Trips on the road right now',
  support: 'Problems and disputes',
  compliance: 'Business and equipment documents',
  reviews: 'Reported reviews',
  payments: 'Money in from contractors',
  payouts: 'Money out to suppliers',
  credit: 'Company credit and overdue invoices',
  fees: 'Commission, fees and cancellation rules',
  reports: 'Numbers and downloads',
  staff: 'RigSetGo team and access',
  audit: 'Who did what, and when',
  settings: 'Switches, messages, area and risk alerts',
  account: 'Your own sign-in and alerts',
};

const KEY_TO_SECTION: Record<string, string> = Object.fromEntries(Object.entries(ROUTES).map(([k, v]) => [v.slice(1), k]));

const TOUR = [
  { photo: 'images/excavator-sunset.jpg', title: 'Welcome, Rachel', text: 'You are the Compliance Officer at RigSetGo. You make sure every supplier, document, listing and review can be trusted.' },
  { photo: 'images/wheel-loaders.jpg', title: 'New suppliers wait for you', text: 'A supplier can only rent out equipment after you check their business details, documents and payout account.' },
  { photo: 'images/road-roller.jpg', title: 'Documents keep machines bookable', text: 'When an equipment document expires, bookings for that machine pause until you accept a new one.' },
  { photo: 'images/pipelayers.jpg', title: 'Every decision has a reason', text: 'Rejecting, taking down or removing always asks for a reason. Everything is saved in Audit History.' },
];

export default function Layout() {
  const { state, update, auth, setAuth, resetDemo } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [menu, setMenu] = useState<'' | 'notif' | 'profile' | 'search'>('');
  const [q, setQ] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [help, setHelp] = useState(false);
  const [slide, setSlide] = useState(0);
  const close = useCallback(() => setMenu(''), []);
  const notifRef = useOutside<HTMLDivElement>(menu === 'notif', close);
  const profRef = useOutside<HTMLDivElement>(menu === 'profile', close);
  const searchRef = useOutside<HTMLDivElement>(menu === 'search', close);

  const counts = sectionCounts(state);
  const unread = state.notifications.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const out: { label: string; sub: string; to: string }[] = [];
    state.companies.forEach((c) => (c.id + c.name + c.legalName + c.email).toLowerCase().includes(s) && out.push({ label: c.name, sub: `${c.type === 'supplier' ? 'Supplier' : 'Contractor'} · ${c.status}`, to: `/companies/${c.id}` }));
    state.users.forEach((u) => (u.name + u.email).toLowerCase().includes(s) && out.push({ label: u.name, sub: `Person · ${u.role} · ${u.companyId ? companyName(state, u.companyId) : 'RigSetGo staff'}`, to: u.companyId ? `/companies/${u.companyId}` : '/staff' }));
    state.listings.forEach((l) => (l.id + l.name).toLowerCase().includes(s) && out.push({ label: l.name, sub: `Listing · ${companyName(state, l.supplierId)} · ${l.status}`, to: `/listings?tab=All&id=${l.id}` }));
    state.docs.forEach((d) => (d.name + d.file).toLowerCase().includes(s) && out.push({ label: d.name, sub: `Document · ${companyName(state, d.companyId)} · ${d.status}`, to: '/compliance?tab=All' }));
    return out.slice(0, 9);
  }, [q, state]);

  if (!auth.signedIn) return <Navigate to="/login" replace />;

  const key = loc.pathname.split('/')[1];
  const title = key ? (key === 'account' ? 'My account' : KEY_TO_SECTION[key] ?? 'Not part of your role') : `Good morning, ${ME.first}`;
  const small = key ? SUBTITLES[key] ?? 'Friday, November 20, 2026' : 'Friday, November 20, 2026';
  const today = [
    { label: 'Suppliers to verify', value: waitingVerification(state).length, to: '/verification' },
    { label: 'Documents to review', value: docsToReview(state).length, to: '/compliance' },
    { label: 'Listings to check', value: listingQueue(state).length + storefrontQueue(state).length, to: '/listings' },
  ];

  const go = (to: string) => {
    setMenu('');
    setQ('');
    nav(to);
  };

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Main menu">
        <img className="logo" src={img('images/logo.svg')} alt="RigSetGo – Construction Equipment Rentals" />
        <div className="profile">
          <div className="avatar lg">{ME.initials}</div>
          <div>
            <div className="muted small">Hello,</div>
            <div className="strong">{ME.name}</div>
            <div className="tiny strong" style={{ color: 'var(--navy)' }}>
              {ME.role}
            </div>
          </div>
        </div>
        <nav className="nav">
          {AGENT_GROUPS.map((g) => (
            <div key={g.group} className="col gap-0">
              <div className="nav-group">{g.group}</div>
              {g.items.map((label) => {
                const Icon = ICONS[label];
                const to = ROUTES[label];
                return (
                  <NavLink key={label} to={to} end={to === '/'} title={label} className={({ isActive }) => (isActive ? 'active' : '')}>
                    <Icon size={20} stroke={1.8} />
                    <span className="nav-label">{SHORT[label] ?? label}</span>
                    {counts[label] > 0 && <span className="count">{counts[label]}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="today-card">
          <b style={{ fontSize: 17 }}>My day</b>
          {today.map((t) => (
            <div key={t.label} className="item" onClick={() => nav(t.to)}>
              <small>{t.label}</small>
              <div>
                <b>{t.value}</b>
                <span>{t.value === 1 ? 'item' : 'items'}</span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <div className="main">
        <header className="header">
          <div className="title">
            <small>{small}</small>
            <h1>{title}</h1>
          </div>
          <div className="header-actions">
            <div className="dropdown" ref={searchRef}>
              <div className="search" style={{ width: 340 }}>
                <IconSearch size={18} color="var(--muted)" />
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setMenu('search');
                  }}
                  onFocus={() => setMenu('search')}
                  placeholder="Search companies, listings, documents…"
                  aria-label="Search"
                />
              </div>
              {menu === 'search' && q.trim().length >= 2 && (
                <div className="menu search-results">
                  {results.length === 0 && <div className="muted small" style={{ padding: 12 }}>No results for “{q}”. Try a company, person, machine or document name.</div>}
                  {results.map((r) => (
                    <button key={r.to + r.label} onClick={() => go(r.to)}>
                      <div>
                        <div className="strong">{r.label}</div>
                        <div className="tiny muted">{r.sub}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="dropdown" ref={notifRef}>
              <button className="icon-btn" aria-label="Notifications" onClick={() => setMenu(menu === 'notif' ? '' : 'notif')}>
                <IconBell size={20} />
                {unread > 0 && <span className="dot">{unread}</span>}
              </button>
              {menu === 'notif' && (
                <div className="menu notif-menu">
                  <div className="row between" style={{ padding: '14px 16px' }}>
                    <b>Notifications</b>
                    <button className="link" onClick={() => update((s) => s.notifications.forEach((n) => (n.read = true)))}>
                      <IconChecks size={14} /> Mark all as read
                    </button>
                  </div>
                  <div className="divider" />
                  <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                    {state.notifications.length === 0 && <div className="muted small" style={{ padding: 16 }}>You’re all caught up.</div>}
                    {state.notifications.map((n) => (
                      <button
                        key={n.id}
                        className={`notif-item ${n.read ? '' : 'unread'}`}
                        onClick={() => {
                          update((s) => {
                            const x = s.notifications.find((y) => y.id === n.id);
                            if (x) x.read = true;
                          });
                          go(n.link);
                        }}
                      >
                        <span className="icon-circle" style={{ width: 34, height: 34 }}>
                          <IconBell size={16} />
                        </span>
                        <div className="grow">
                          <div className="small" style={{ fontWeight: n.read ? 400 : 600 }}>
                            {n.text}
                          </div>
                          <div className="tiny muted">{n.time}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="dropdown" ref={profRef}>
              <button className="row" style={{ background: 'none', border: 'none', cursor: 'pointer', gap: 10 }} onClick={() => setMenu(menu === 'profile' ? '' : 'profile')} aria-label="Profile menu">
                <div className="avatar">{ME.initials}</div>
                <div style={{ textAlign: 'left' }}>
                  <div className="strong small">{ME.name}</div>
                  <div className="tiny muted">{ME.role}</div>
                </div>
                <IconChevronDown size={16} color="var(--muted)" />
              </button>
              {menu === 'profile' && (
                <div className="menu">
                  <div style={{ padding: '8px 12px' }}>
                    <div className="strong">{ME.name}</div>
                    <div className="tiny muted">{ME.email}</div>
                  </div>
                  <div className="sep" />
                  <button onClick={() => go('/account')}>
                    <IconUserCircle size={18} /> My account
                  </button>
                  <button
                    onClick={() => {
                      setMenu('');
                      setSlide(0);
                      setAuth({ tourOpen: true });
                    }}
                  >
                    <IconRoute size={18} /> Take the welcome tour
                  </button>
                  <button
                    onClick={() => {
                      setMenu('');
                      setConfirmReset(true);
                    }}
                  >
                    <IconRefresh size={18} /> Reset demo data
                  </button>
                  <div className="sep" />
                  <button
                    onClick={() => {
                      setMenu('');
                      setAuth({ signedIn: false, codeStep: false, wrongCodes: 0 });
                      nav('/login');
                    }}
                  >
                    <IconLogout size={18} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>

        <footer className="footer">
          <span>© 2026 RigSetGo · Atlanta, GA · Platform portal · Compliance Officer</span>
          <nav>
            <button onClick={() => setHelp(true)}>
              <IconHelpCircle size={14} style={{ verticalAlign: -2 }} /> Help
            </button>
            <button onClick={() => setHelp(true)}>Privacy</button>
            <button onClick={() => setHelp(true)}>Terms</button>
          </nav>
        </footer>
      </div>

      {confirmReset && (
        <ConfirmDialog
          title="Reset demo data?"
          text="All changes you made in this demo will be cleared and the sample data will come back. You will stay signed in."
          confirmLabel="Reset demo data"
          onConfirm={() => {
            resetDemo();
            nav('/');
          }}
          onClose={() => setConfirmReset(false)}
        />
      )}

      {help && (
        <Modal title="Help and policies" sub="Notes for the RigSetGo team." onClose={() => setHelp(false)} footer={<button className="btn btn-secondary" onClick={() => setHelp(false)}>Close</button>}>
          <div className="col gap-8">
            <div className="strong">Who to ask</div>
            <div className="muted small">Your role and access, suspending a supplier: Nick (Super Admin). Support cases and bookings: Angela Brooks and Marcus Lee (Support). Payments and payouts: David Owens (Finance). Technical problems: tech@rigsetgo.com.</div>
            <div className="strong">Privacy</div>
            <div className="muted small">Staff see only what their role allows. Bank details are never shown in full (last 4 digits only). Every action is saved in Audit History.</div>
            <div className="strong">Terms</div>
            <div className="muted small">A supplier is approved only when every check is done. Every rejection, take-down or removal needs a reason the other side can read. Business documents: licence, insurance and W-9. Equipment documents follow the list for each category.</div>
          </div>
        </Modal>
      )}

      {auth.tourOpen && (
        <div className="backdrop">
          <div className="modal tour" role="dialog" aria-label="Welcome tour">
            <div className="hero-photo">
              <img src={img(TOUR[slide].photo)} alt="" />
            </div>
            <div className="modal-body" style={{ alignItems: 'center' }}>
              <div className="tiny strong" style={{ color: 'var(--navy)' }}>
                Step {slide + 1} of {TOUR.length}
              </div>
              <h2 style={{ fontSize: 24 }}>{TOUR[slide].title}</h2>
              <p className="muted">{TOUR[slide].text}</p>
              <div className="dots" style={{ marginTop: 4 }}>
                {TOUR.map((_, i) => (
                  <i key={i} className={i === slide ? 'on' : ''} style={{ background: i === slide ? undefined : 'var(--line-strong)' }} />
                ))}
              </div>
            </div>
            <div className="modal-foot" style={{ justifyContent: 'space-between' }}>
              <button className="btn btn-ghost" onClick={() => setAuth({ tourOpen: false, tourDone: true })}>
                Skip tour
              </button>
              <div className="row">
                {slide > 0 && (
                  <button className="btn btn-secondary" onClick={() => setSlide(slide - 1)}>
                    Back
                  </button>
                )}
                {slide < TOUR.length - 1 ? (
                  <button className="btn btn-primary" onClick={() => setSlide(slide + 1)}>
                    Next
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={() => setAuth({ tourOpen: false, tourDone: true })}>
                    Start using RigSetGo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
