import type { AppState, Booking, Company } from './types';
import { TODAY } from './seed';
import { bookingTotal, commission, daysUntil, supplierShare } from './utils';

/** Where every sidebar section lives. */
export const ROUTES: Record<string, string> = {
  Dashboard: '/',
  'Supplier Verification': '/verification',
  'Companies & Users': '/companies',
  'Listings Moderation': '/listings',
  'Categories & Catalog': '/catalog',
  'Bookings Oversight': '/bookings',
  'Deliveries & Tracking': '/deliveries',
  'Support & Disputes': '/support',
  'Compliance Documents': '/compliance',
  'Reviews Moderation': '/reviews',
  'Payments & Refunds': '/payments',
  'Payouts & Reconciliation': '/payouts',
  'Credit & Collections': '/credit',
  'Fees & Policies': '/fees',
  'Reports & Exports': '/reports',
  'Staff & Roles': '/staff',
  'Audit History': '/audit',
  'Platform Settings': '/settings',
};

export const suppliers = (s: AppState) => s.companies.filter((c) => c.type === 'supplier');
export const contractors = (s: AppState) => s.companies.filter((c) => c.type === 'contractor');
export const staff = (s: AppState) => s.users.filter((u) => u.companyId === null);

export const waitingVerification = (s: AppState) => suppliers(s).filter((c) => c.status === 'Pending' || c.status === 'Needs information');
export const listingQueue = (s: AppState) => s.listings.filter((l) => l.status === 'Under review' || (l.flag === 'Reported' && l.status === 'Published'));
export const storefrontQueue = (s: AppState) => s.storefrontChanges.filter((c) => c.status === 'Waiting');
export const openCases = (s: AppState) => s.cases.filter((c) => c.status !== 'Resolved');
export const unassignedCases = (s: AppState) => s.cases.filter((c) => c.status === 'New');
export const docsToReview = (s: AppState) => s.docs.filter((d) => d.status === 'Under review');
export const docsExpiring = (s: AppState) => s.docs.filter((d) => d.status === 'Expiring soon' || d.status === 'Expired');
export const reportedReviews = (s: AppState) => s.reviews.filter((r) => r.status === 'Reported');
export const paymentIssues = (s: AppState) => s.payments.filter((p) => (p.status === 'Pending' || p.status === 'Failed') && !p.exception);
export const payoutIssues = (s: AppState) => s.payouts.filter((p) => p.status === 'On hold' || p.status === 'Failed' || (p.status === 'Paid' && !p.reconciled));
export const creditQueue = (s: AppState) => s.creditApps.filter((a) => a.status === 'Under review');
export const overdueInvoices = (s: AppState) => s.invoices.filter((i) => i.status === 'Overdue' || (i.status === 'Open' && i.due < TODAY));
export const openAlerts = (s: AppState) => s.alerts.filter((a) => a.status !== 'Cleared');
export const lateJobs = (s: AppState) => s.jobs.filter((j) => j.late && j.status !== 'Done');

/** Number shown next to each section in the sidebar. */
export function sectionCounts(s: AppState): Record<string, number> {
  return {
    'Supplier Verification': waitingVerification(s).length,
    'Listings Moderation': listingQueue(s).length + storefrontQueue(s).length,
    'Compliance Documents': docsToReview(s).length,
    'Reviews Moderation': reportedReviews(s).length,
  };
}

export const company = (s: AppState, id: string) => s.companies.find((c) => c.id === id) as Company;
export const usersOf = (s: AppState, id: string) => s.users.filter((u) => u.companyId === id);
export const adminOf = (s: AppState, id: string) => usersOf(s, id)[0];

/** Money on one booking, split the same way everywhere. */
export function split(s: AppState, b: Booking) {
  const total = bookingTotal(s, b);
  const fee = commission(s, b);
  const share = supplierShare(s, b);
  const payment = s.payments.find((p) => p.bookingId === b.id);
  const captured = payment && (payment.status === 'Paid' || payment.status === 'Partly refunded') ? payment.amount - payment.refunded : 0;
  return { total, fee, share, tax: b.tax, deposit: b.deposit, payment, captured };
}

/** Documents a supplier must have accepted before approval. */
export const REQUIRED_BUSINESS_DOCS = ['Business license', 'Certificate of insurance', 'Tax ID (W-9)'];

export function verificationChecks(s: AppState, c: Company) {
  const docs = s.docs.filter((d) => d.companyId === c.id && !d.listingId);
  const docChecks = REQUIRED_BUSINESS_DOCS.map((name) => {
    const d = docs.find((x) => x.name === name);
    return { label: name, ok: !!d && d.status === 'Accepted', doc: d, note: !d ? 'Not uploaded' : d.status === 'Accepted' ? `Accepted · expires ${d.expires}` : d.status };
  });
  const admin = adminOf(s, c.id);
  return [
    { label: 'Business details and EIN', ok: !!c.ein && !!c.legalName, note: `${c.legalName} · EIN ${c.ein}` },
    { label: 'Admin email verified', ok: !!admin, note: admin ? admin.email : 'No admin yet' },
    ...docChecks,
    { label: 'Payout account connected', ok: c.payout?.status === 'Connected', note: c.payout ? `${c.payout.provider} · ${c.payout.status}` : 'Not connected' },
  ];
}

export const daysOverdue = (due: string) => Math.max(0, -daysUntil(due));

/** Download any table as a CSV file. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const text = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Download a plain text file (statements, receipts, document copies in the demo). */
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Sample totals for earlier months (marketplace launched June 2026). November is worked out from the bookings. */
export const PAST_MONTHS = [
  { month: 'Jun', bookings: 3, value: 12400, revenue: 1755 },
  { month: 'Jul', bookings: 5, value: 19800, revenue: 2802 },
  { month: 'Aug', bookings: 7, value: 28600, revenue: 4047 },
  { month: 'Sep', bookings: 9, value: 36900, revenue: 5222 },
  { month: 'Oct', bookings: 12, value: 44300, revenue: 5015 },
];

export function monthly(s: AppState) {
  const nov = s.bookings.filter((b) => b.start.startsWith('2026-11') && b.status !== 'Cancelled');
  return [
    ...PAST_MONTHS,
    { month: 'Nov', bookings: nov.length, value: nov.reduce((a, b) => a + bookingTotal(s, b), 0), revenue: nov.reduce((a, b) => a + commission(s, b), 0) },
  ];
}
