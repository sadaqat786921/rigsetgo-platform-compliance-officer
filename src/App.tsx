import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { IconLock } from '@tabler/icons-react';
import { StoreProvider } from './store/store';
import Layout from './components/Layout';
import { Login, SecurityCode, Locked, Invite } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { VerificationList, VerificationDetail } from './pages/Verification';
import { CompanyList, CompanyDetail } from './pages/Companies';
import Listings from './pages/Listings';
import Catalog from './pages/Catalog';
import Compliance from './pages/Compliance';
import Reviews from './pages/Reviews';
import Audit from './pages/Audit';
import Account from './pages/Account';
import { Empty } from './components/ui';
import { ME } from './data/seed';

/** Platform sections that belong to other RigSetGo roles, and who looks after them. */
export const NOT_MINE: Record<string, { name: string; who: string }> = {
  bookings: { name: 'Bookings Oversight', who: 'Angela Brooks and Marcus Lee (Support Agents)' },
  deliveries: { name: 'Deliveries & Tracking', who: 'Angela Brooks and Marcus Lee (Support Agents)' },
  support: { name: 'Support & Disputes', who: 'Angela Brooks and Marcus Lee (Support Agents)' },
  payments: { name: 'Payments & Refunds', who: 'David Owens (Finance Officer)' },
  payouts: { name: 'Payouts & Reconciliation', who: 'David Owens (Finance Officer)' },
  credit: { name: 'Credit & Collections', who: 'David Owens (Finance Officer)' },
  reports: { name: 'Reports & Exports', who: 'David Owens (Finance Officer)' },
  fees: { name: 'Fees & Policies', who: 'Nick (Super Admin)' },
  staff: { name: 'Staff & Roles', who: 'Nick (Super Admin)' },
  settings: { name: 'Platform Settings', who: 'Nick (Super Admin)' },
};

function NoAccess() {
  const loc = useLocation();
  const s = NOT_MINE[loc.pathname.split('/')[1]];
  if (!s) return <Empty title="Page not found" text="This page does not exist." action={<Link className="btn btn-primary" to="/">Go to the dashboard</Link>} />;
  return (
    <section className="card">
      <Empty
        icon={<IconLock size={28} />}
        title={`${s.name} is not part of your role`}
        text={`As a ${ME.role}, you can see the Dashboard, Supplier Verification, Companies & Users, Listings Moderation, Categories & Catalog, Compliance Documents, Reviews Moderation and Audit History. ${s.name} is looked after by ${s.who}. If you need access, ask ${ME.admin}, the Super Admin.`}
        action={
          <Link className="btn btn-primary" to="/">
            Go to the dashboard
          </Link>
        }
      />
    </section>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/login/code" element={<SecurityCode />} />
          <Route path="/login/locked" element={<Locked />} />
          <Route path="/invite" element={<Invite />} />
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="verification" element={<VerificationList />} />
            <Route path="verification/:id" element={<VerificationDetail />} />
            <Route path="companies" element={<CompanyList />} />
            <Route path="companies/:id" element={<CompanyDetail />} />
            <Route path="listings" element={<Listings />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="compliance" element={<Compliance />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="audit" element={<Audit />} />
            <Route path="account" element={<Account />} />
            <Route path="*" element={<NoAccess />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
