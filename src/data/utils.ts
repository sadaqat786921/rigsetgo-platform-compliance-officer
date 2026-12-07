import type { AppState, Booking } from './types';
import { TODAY } from './seed';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const money = (n: number, cents = false) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

export const parse = (d: string) => {
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, day);
};

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fmtDate = (d: string) => {
  if (!d) return '—';
  const x = parse(d);
  return `${MONTHS[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`;
};

export const shortDate = (d: string) => {
  if (!d) return '—';
  const x = parse(d);
  return `${MONTHS[x.getMonth()]} ${x.getDate()}`;
};

export const fmtStamp = (s: string) => {
  const [d, t] = s.split(' ');
  if (!t) return fmtDate(d);
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 === 0 ? 12 : h % 12;
  const day = d === TODAY ? 'Today' : shortDate(d);
  return `${day}, ${hh}:${String(m).padStart(2, '0')} ${ap}`;
};

export const addDays = (d: string, n: number) => {
  const x = parse(d);
  x.setDate(x.getDate() + n);
  return iso(x);
};

/** Number of rental days, counting both the first and the last day. */
export const rentalDays = (start: string, end: string) =>
  Math.max(1, Math.round((parse(end).getTime() - parse(start).getTime()) / 86400000) + 1);

export const daysUntil = (d: string) => Math.round((parse(d).getTime() - parse(TODAY).getTime()) / 86400000);

export const initials = (name: string) =>
  name
    .replace(/[^A-Za-z& ]/g, '')
    .split(' ')
    .filter((w) => w && w !== '&')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const docStatusFor = (expires: string) => {
  if (!expires) return 'Accepted' as const;
  const d = daysUntil(expires);
  if (d < 0) return 'Expired' as const;
  if (d <= 30) return 'Expiring soon' as const;
  return 'Accepted' as const;
};

export const companyName = (s: AppState, id: string | null) => (id ? s.companies.find((c) => c.id === id)?.name ?? id : 'RigSetGo');
export const listingName = (s: AppState, id: string) => s.listings.find((l) => l.id === id)?.name ?? 'Equipment';

/** Fee version in force today (the newest one that has started). */
export const currentFee = (s: AppState) => [...s.fees].filter((f) => f.from <= TODAY).sort((a, b) => b.from.localeCompare(a.from))[0] ?? s.fees[0];
const feeOf = (s: AppState, b: Booking) => s.fees.find((f) => f.id === b.feeVersion) ?? currentFee(s);

/** Contractor pays: rental + delivery + tax (+ contractor service fee of the booking's fee version). Deposits are separate. */
export const bookingTotal = (s: AppState, b: Booking) => Math.round(b.rental + b.delivery + b.tax + ((b.rental + b.delivery) * feeOf(s, b).serviceFee) / 100);
/** RigSetGo commission, from the fee version saved on the booking. */
export const commission = (s: AppState, b: Booking) => Math.round(((b.rental + b.delivery) * feeOf(s, b).commission) / 100);
export const supplierShare = (s: AppState, b: Booking) => (b.status === 'Cancelled' ? 0 : b.rental + b.delivery - commission(s, b));
export const commissionRate = (s: AppState, b: Booking) => feeOf(s, b).commission;
