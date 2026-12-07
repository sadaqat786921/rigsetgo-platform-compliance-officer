import type { AppState, Company, Doc, Listing } from './types';
import { addDays } from './utils';
import { TODAY } from './seed';

/** Shared changes used from several sections, so the result is the same everywhere. */

export const stamp = () => {
  const d = new Date();
  return `${TODAY} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** A listing cannot be booked while one of its equipment documents has expired. */
export const listingPaused = (s: AppState, l: Listing) => s.docs.some((d) => d.listingId === l.id && d.status === 'Expired');

export function setCompanyStatus(s: AppState, id: string, status: Company['status'], reason: string, who: string) {
  const c = s.companies.find((x) => x.id === id)!;
  const before = c.status;
  c.status = status;
  c.statusReason = ['Approved', 'Active', 'Pending'].includes(status) ? undefined : reason;
  if (status === 'Approved' && !c.verifiedOn) c.verifiedOn = TODAY;
  c.timeline.push({ time: stamp(), text: `${status === 'Approved' && before !== 'Suspended' ? 'Approved. Verified badge shown' : status} by ${who}${reason ? `: ${reason}` : ''}` });
  if (status === 'Suspended') {
    s.users.filter((u) => u.companyId === id && u.status === 'Active').forEach((u) => {
      u.status = 'Suspended';
      u.statusReason = 'Company suspended';
    });
    s.listings.filter((l) => l.supplierId === id && l.status === 'Published').forEach((l) => {
      l.status = 'Taken down';
      l.reason = 'Supplier suspended';
    });
    const acct = s.creditAccounts.find((a) => a.contractorId === id);
    if (acct) {
      acct.status = 'Paused';
      acct.pauseReason = 'Company suspended';
    }
  }
  if ((status === 'Approved' || status === 'Active') && before === 'Suspended') {
    s.users.filter((u) => u.companyId === id && u.statusReason === 'Company suspended').forEach((u) => {
      u.status = 'Active';
      u.statusReason = undefined;
    });
    s.listings.filter((l) => l.supplierId === id && l.reason === 'Supplier suspended').forEach((l) => {
      l.status = 'Published';
      l.reason = undefined;
    });
  }
}

export function acceptDoc(s: AppState, id: string, who: string) {
  const d = s.docs.find((x) => x.id === id)!;
  d.status = 'Accepted';
  d.reason = undefined;
  logDoc(s, d, `${d.name} accepted by ${who}`);
}

export function rejectDoc(s: AppState, id: string, reason: string, who: string) {
  const d = s.docs.find((x) => x.id === id)!;
  d.status = 'Rejected';
  d.reason = reason;
  logDoc(s, d, `${d.name} rejected by ${who}: ${reason}`);
}

/** Demo: the supplier uploads a fresh copy (new file, new expiry) that waits for review. */
export function supplierUploads(s: AppState, d: Doc) {
  const x = s.docs.find((y) => y.id === d.id)!;
  x.file = x.file.replace(/(-\d{4})?\.pdf$/, '-2027.pdf');
  x.uploaded = TODAY;
  x.expires = addDays(TODAY, 365);
  x.status = 'Under review';
  x.reason = undefined;
  x.reminded = false;
  logDoc(s, x, `New ${x.name.toLowerCase()} uploaded by the supplier`);
}

function logDoc(s: AppState, d: Doc, text: string) {
  const c = s.companies.find((x) => x.id === d.companyId);
  c?.timeline.push({ time: stamp(), text });
}

/**
 * Refund money to the contractor. Never more than what was actually captured.
 * If the supplier was already paid for this booking, the same amount is recovered from their next payout.
 */
export function refundPayment(s: AppState, bookingId: string, amount: number, reason: string, who: string) {
  const b = s.bookings.find((x) => x.id === bookingId)!;
  const p = s.payments.find((x) => x.bookingId === bookingId);
  if (p) {
    p.refunded += amount;
    p.status = p.refunded >= p.amount ? 'Refunded' : 'Partly refunded';
    b.payment = p.status;
  }
  b.refund = 'Refunded';
  b.timeline.push({ time: stamp(), text: `Refund of $${amount.toLocaleString('en-US')} sent by ${who}: ${reason}` });
  if (b.payout === 'Paid') {
    const next = s.payouts.filter((x) => x.supplierId === b.supplierId && x.status === 'Scheduled').sort((a, c) => a.date.localeCompare(c.date))[0];
    if (next) {
      next.adjustment -= amount;
      next.amount -= amount;
      next.adjustmentNote = `Recovery: refund on ${b.id} after payout`;
      b.timeline.push({ time: stamp(), text: `$${amount.toLocaleString('en-US')} will be recovered from payout ${next.id}` });
    } else {
      b.timeline.push({ time: stamp(), text: `$${amount.toLocaleString('en-US')} to recover from the supplier's next payout` });
    }
  } else if (b.payout === 'Scheduled') {
    const po = s.payouts.find((x) => x.bookings.includes(b.id) && x.status === 'Scheduled');
    if (po) {
      po.adjustment -= amount;
      po.amount -= amount;
      po.adjustmentNote = `Refund on ${b.id}`;
    }
  }
}
