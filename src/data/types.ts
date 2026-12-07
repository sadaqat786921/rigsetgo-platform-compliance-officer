/** Data model for the RigSetGo Platform (Super Admin) portal. One marketplace, many suppliers and contractors. */

export type VerifyState = 'Pending' | 'Needs information' | 'Approved' | 'Suspended' | 'Rejected';
export type ContractorState = 'Active' | 'Suspended';

export interface TimelineEvent {
  time: string;
  text: string;
}

export interface PayoutAccount {
  provider: 'Stripe' | 'PayPal' | 'Square';
  bank: string;
  last4: string;
  status: 'Connected' | 'Not connected' | 'Needs attention';
  changedOn?: string;
}

export interface Company {
  id: string;
  type: 'supplier' | 'contractor';
  name: string;
  legalName: string;
  ein: string;
  address: string;
  phone: string;
  email: string;
  joined: string;
  status: VerifyState | ContractorState;
  statusReason?: string;
  verifiedOn?: string;
  submittedOn?: string;
  serviceAreas?: string[];
  rating?: number;
  payout?: PayoutAccount;
  timeline: TimelineEvent[];
}

export interface User {
  id: string;
  companyId: string | null; // null = RigSetGo staff
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Invited' | 'Suspended';
  lastActive: string;
  mfa: boolean;
  refundLimit?: number;
  statusReason?: string;
}

export type ListingState = 'Published' | 'Under review' | 'Changes requested' | 'Taken down' | 'Draft';

export interface Listing {
  id: string;
  supplierId: string;
  name: string;
  category: string;
  units: number;
  daily: number;
  photo: string;
  status: ListingState;
  flag?: 'New listing' | 'Changed' | 'Reported';
  flagNote?: string;
  reason?: string;
  submitted: string;
}

export interface StorefrontChange {
  id: string;
  supplierId: string;
  field: 'Business name' | 'Phone' | 'Email';
  from: string;
  to: string;
  at: string;
  status: 'Waiting' | 'Approved' | 'Rejected';
  reason?: string;
}

export type BookingStatus = 'Pending payment' | 'Confirmed' | 'Out for delivery' | 'Active' | 'Return requested' | 'Returned' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  contractorId: string;
  supplierId: string;
  listingId: string;
  unit: string;
  start: string;
  end: string;
  jobsite: string;
  rental: number;
  delivery: number;
  tax: number;
  deposit: number;
  status: BookingStatus;
  payment: 'Paid' | 'Pending' | 'Failed' | 'Refunded' | 'Partly refunded' | 'On credit';
  refund: 'None' | 'Requested' | 'Refunded';
  payout: 'Not due' | 'Scheduled' | 'Paid' | 'On hold' | 'Failed';
  dispute: 'None' | 'Open' | 'Under review' | 'Resolved';
  method: string;
  feeVersion: string;
  timeline: TimelineEvent[];
  notes: TimelineEvent[];
  cancelReason?: string;
}

export interface Job {
  id: string;
  bookingId: string;
  type: 'Delivery' | 'Pickup';
  window: string;
  driver: string;
  status: 'Scheduled' | 'On the way' | 'Done';
  progress: number;
  late?: string;
  ticket?: { photos: number; fuel: string; meter: number; signedBy: string; idMatches: boolean; note?: string };
}

export interface Doc {
  id: string;
  companyId: string;
  listingId?: string;
  name: string;
  file: string;
  uploaded: string;
  expires: string;
  status: 'Under review' | 'Accepted' | 'Rejected' | 'Expiring soon' | 'Expired';
  reason?: string;
  reminded?: boolean;
}

export interface Message {
  from: string;
  side: 'contractor' | 'supplier' | 'staff';
  text: string;
  time: string;
  internal?: boolean;
  files?: string[];
}

export interface Case {
  id: string;
  bookingId: string;
  type: 'Late delivery' | 'Breakdown' | 'Wrong machine' | 'Damage' | 'Billing' | 'Dispute';
  subject: string;
  raisedBy: string;
  opened: string;
  status: 'New' | 'Assigned' | 'Waiting on customer' | 'Resolved';
  assignee?: string;
  priority: 'Normal' | 'High';
  messages: Message[];
  evidence: string[];
  resolution?: string;
  refund?: number;
}

export interface Review {
  id: string;
  bookingId: string;
  contractorId: string;
  supplierId: string;
  stars: number;
  accuracy: number;
  delivery: number;
  service: number;
  comment: string;
  date: string;
  status: 'Published' | 'Reported' | 'Kept' | 'Removed';
  report?: { by: string; reason: string; at: string };
  decision?: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  companyId: string;
  method: 'Card' | 'ACH';
  provider: 'Stripe' | 'PayPal' | 'Square';
  amount: number;
  refunded: number;
  date: string;
  status: 'Paid' | 'Pending' | 'Failed' | 'Refunded' | 'Partly refunded';
  failReason?: string;
  exception?: string;
}

export interface Payout {
  id: string;
  supplierId: string;
  date: string;
  gross: number;
  fees: number;
  adjustment: number;
  amount: number;
  bookings: string[];
  status: 'Scheduled' | 'Paid' | 'Failed' | 'On hold';
  reason?: string;
  reconciled: boolean;
  providerRef: string;
  adjustmentNote?: string;
}

export interface CreditApplication {
  id: string;
  contractorId: string;
  requested: number;
  submitted: string;
  yearsInBusiness: number;
  references: string[];
  status: 'Under review' | 'Approved' | 'Declined';
  terms?: 'Net 30' | 'Net 60';
  limit?: number;
  reason?: string;
}

export interface Invoice {
  id: string;
  contractorId: string;
  bookingId: string;
  amount: number;
  issued: string;
  due: string;
  status: 'Open' | 'Paid' | 'Overdue';
  reminders: number;
}

export interface CreditAccount {
  contractorId: string;
  terms: 'Net 30' | 'Net 60';
  limit: number;
  status: 'Good standing' | 'Paused';
  pauseReason?: string;
  notes: TimelineEvent[];
}

export interface Category {
  id: string;
  name: string;
  docs: string[];
  specs: string[];
  active: boolean;
}

export interface FeeVersion {
  id: string;
  commission: number;
  serviceFee: number;
  holdMinutes: number;
  quoteHours: number;
  payoutRule: string;
  from: string;
  by: string;
  note: string;
}

export interface PolicyTemplate {
  id: string;
  name: string;
  text: string;
}

export interface Role {
  id: string;
  name: string;
  locked: boolean;
  description: string;
  sections: string[];
  refundLimit: number;
}

export interface Audit {
  id: string;
  time: string;
  who: string;
  area: string;
  text: string;
}

export interface Notification {
  id: string;
  text: string;
  time: string;
  read: boolean;
  link: string;
}

export interface RiskAlert {
  id: string;
  type: 'Bank change' | 'Many cancellations' | 'Failed payments';
  companyId: string;
  text: string;
  at: string;
  status: 'Open' | 'Cleared' | 'Payouts held';
}

export interface Template {
  id: string;
  name: string;
  channel: 'Email' | 'SMS' | 'In-app';
  text: string;
}

export interface Settings {
  features: Record<string, boolean>;
  serviceArea: string[];
  templates: Template[];
}

export interface AppState {
  companies: Company[];
  users: User[];
  listings: Listing[];
  storefrontChanges: StorefrontChange[];
  bookings: Booking[];
  jobs: Job[];
  docs: Doc[];
  cases: Case[];
  reviews: Review[];
  payments: Payment[];
  payouts: Payout[];
  creditApps: CreditApplication[];
  creditAccounts: CreditAccount[];
  invoices: Invoice[];
  categories: Category[];
  fees: FeeVersion[];
  policies: PolicyTemplate[];
  roles: Role[];
  alerts: RiskAlert[];
  settings: Settings;
  notifications: Notification[];
  history: Audit[];
}
