import type { AppState, Booking, Company } from './types';

/** Demo date. Everything in the sample data is relative to this day. */
export const TODAY = '2026-11-20';

/** The signed-in person: Nick, RigSetGo Platform Super Admin. */
/** The signed-in person: Rachel Kim, RigSetGo Compliance Officer. Invited by Nick (Super Admin). */
export const ME = { id: 'U-4', name: 'Rachel Kim', first: 'Rachel', initials: 'RK', role: 'Compliance Officer', email: 'rachel@rigsetgo.com', phone: '(404) 555-0144', admin: 'Nick' };

/** Sections the Compliance Officer role opens (same as the locked role in the Platform portal). */
export const MY_SECTIONS = ['Dashboard', 'Supplier Verification', 'Companies & Users', 'Listings Moderation', 'Categories & Catalog', 'Compliance Documents', 'Reviews Moderation', 'Audit History'];

/** All sidebar sections in the Platform portal, grouped. Roles switch sections on and off. */
export const SECTION_GROUPS: { group: string; items: string[] }[] = [
  { group: 'Overview', items: ['Dashboard'] },
  { group: 'Marketplace', items: ['Supplier Verification', 'Companies & Users', 'Listings Moderation', 'Categories & Catalog'] },
  { group: 'Operations', items: ['Bookings Oversight', 'Deliveries & Tracking', 'Support & Disputes', 'Compliance Documents', 'Reviews Moderation'] },
  { group: 'Money', items: ['Payments & Refunds', 'Payouts & Reconciliation', 'Credit & Collections', 'Fees & Policies', 'Reports & Exports'] },
  { group: 'Administration', items: ['Staff & Roles', 'Audit History', 'Platform Settings'] },
];
export const SECTIONS = SECTION_GROUPS.flatMap((g) => g.items);

const sup = (id: string, name: string, legal: string, status: Company['status'], extra: Partial<Company> = {}): Company => ({
  id, type: 'supplier', name, legalName: legal, ein: `58-${id.slice(2).padStart(7, '4')}`, address: 'Atlanta, GA', phone: '(404) 555-0' + (100 + Number(id.slice(2)) * 7), email: `office@${name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
  joined: '2026-09-01', status, rating: 4.6, serviceAreas: ['Fulton', 'DeKalb', 'Cobb'], timeline: [], ...extra,
});
const con = (id: string, name: string, status: Company['status'], extra: Partial<Company> = {}): Company => ({
  id, type: 'contractor', name, legalName: `${name} LLC`, ein: `58-${id.slice(2).padStart(7, '7')}`, address: 'Atlanta, GA', phone: '(404) 555-0' + (300 + Number(id.slice(2)) * 9), email: `rentals@${name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
  joined: '2026-09-10', status, timeline: [], ...extra,
});

const bk = (b: Partial<Booking> & Pick<Booking, 'id' | 'contractorId' | 'supplierId' | 'listingId' | 'start' | 'end' | 'rental' | 'status'>): Booking => ({
  unit: 'U-1', jobsite: 'Atlanta, GA', delivery: 250, tax: Math.round(b.rental * 0.06), deposit: 1500, payment: 'Paid', refund: 'None', payout: 'Not due', dispute: 'None', method: 'Card · Stripe', feeVersion: 'FV-2',
  timeline: [{ time: `${b.start} 08:00`, text: 'Booking created' }], notes: [], ...b,
});

export function seed(): AppState {
  return {
    companies: [
      sup('S-1', 'Atlanta Heavy Rentals', 'Atlanta Heavy Rentals LLC', 'Approved', { verifiedOn: '2026-09-14', rating: 4.8, payout: { provider: 'Stripe', bank: 'Truist Bank', last4: '4417', status: 'Connected' }, address: '1450 Fulton Industrial Blvd, Atlanta, GA', serviceAreas: ['Fulton', 'DeKalb', 'Cobb', 'Gwinnett', 'Clayton'], timeline: [{ time: '2026-09-14 10:00', text: 'Approved by Rachel Kim. Verified badge shown' }] }),
      sup('S-2', 'Peach State Lift & Access', 'Peach State Lift & Access Inc.', 'Approved', { verifiedOn: '2026-09-22', rating: 4.5, payout: { provider: 'PayPal', bank: 'Wells Fargo', last4: '2290', status: 'Connected' }, timeline: [{ time: '2026-09-22 11:30', text: 'Approved by Rachel Kim' }] }),
      sup('S-3', 'Southeast Skid Rentals', 'Southeast Skid Rentals LLC', 'Approved', { verifiedOn: '2026-10-03', rating: 4.1, payout: { provider: 'Square', bank: 'Bank of America', last4: '7781', status: 'Connected', changedOn: '2026-11-19' }, timeline: [{ time: '2026-11-19 22:14', text: 'Payout bank changed by Luis Ortega (security code used)' }] }),
      sup('S-4', 'Metro Crane & Rigging', 'Metro Crane & Rigging LLC', 'Pending', { submittedOn: '2026-11-18', rating: undefined, payout: { provider: 'Stripe', bank: 'Regions Bank', last4: '0552', status: 'Connected' }, timeline: [{ time: '2026-11-18 15:02', text: 'Application submitted by Ben Carter' }] }),
      sup('S-5', 'Georgia Dirt Works Equipment', 'Georgia Dirt Works Equipment Co.', 'Needs information', { submittedOn: '2026-11-12', statusReason: 'Certificate of insurance has expired. Please upload a current one.', rating: undefined, payout: { provider: 'Square', bank: 'Synovus', last4: '3108', status: 'Connected' }, timeline: [{ time: '2026-11-14 09:20', text: 'More information asked by Rachel Kim: certificate of insurance expired' }] }),
      sup('S-6', 'Buckhead Tool & Equipment', 'Buckhead Tool & Equipment LLC', 'Suspended', { verifiedOn: '2026-09-30', statusReason: 'Three missed deliveries in October. Suspended while we review.', rating: 2.9, payout: { provider: 'Stripe', bank: 'Chase', last4: '6620', status: 'Connected' }, timeline: [{ time: '2026-11-02 16:40', text: 'Suspended by Nick: three missed deliveries' }] }),
      sup('S-7', 'Chattahoochee Machinery', 'Chattahoochee Machinery Inc.', 'Rejected', { submittedOn: '2026-10-20', statusReason: 'Business licence could not be verified with the county.', rating: undefined, payout: { provider: 'PayPal', bank: '—', last4: '—', status: 'Not connected' }, timeline: [{ time: '2026-10-24 13:10', text: 'Rejected by Rachel Kim: business licence could not be verified' }] }),
      sup('S-8', 'Gwinnett Compact Rentals', 'Gwinnett Compact Rentals LLC', 'Pending', { submittedOn: '2026-11-20', rating: undefined, payout: { provider: 'PayPal', bank: '—', last4: '—', status: 'Not connected' }, timeline: [{ time: '2026-11-20 07:45', text: 'Application submitted by Joy Park' }] }),
      con('C-1', 'Turner Construction', 'Active'),
      con('C-2', 'New South Construction', 'Active'),
      con('C-3', 'Choate Construction', 'Active'),
      con('C-4', 'Robins & Morton', 'Active'),
      con('C-5', 'Holder Construction', 'Active'),
      con('C-6', 'Batson-Cook', 'Active'),
      con('C-7', 'Brasfield & Gorrie', 'Suspended', { statusReason: 'Invoice INV-23801 is more than 60 days overdue.', timeline: [{ time: '2026-11-16 10:05', text: 'Suspended by David Owens: invoice more than 60 days overdue' }] }),
    ],
    users: [
      { id: 'U-1', companyId: null, name: 'Nick', email: 'nick@rigsetgo.com', role: 'Super Admin', status: 'Active', lastActive: 'Now', mfa: true },
      { id: 'U-2', companyId: null, name: 'Angela Brooks', email: 'angela@rigsetgo.com', role: 'Support Agent', status: 'Active', lastActive: 'Today, 8:02 AM', mfa: true, refundLimit: 500 },
      { id: 'U-3', companyId: null, name: 'Marcus Lee', email: 'marcus@rigsetgo.com', role: 'Support Agent', status: 'Active', lastActive: 'Yesterday', mfa: true, refundLimit: 500 },
      { id: 'U-4', companyId: null, name: 'Rachel Kim', email: 'rachel@rigsetgo.com', role: 'Compliance Officer', status: 'Active', lastActive: 'Today, 7:40 AM', mfa: true },
      { id: 'U-5', companyId: null, name: 'David Owens', email: 'david@rigsetgo.com', role: 'Finance Officer', status: 'Active', lastActive: 'Today, 9:12 AM', mfa: true, refundLimit: 5000 },
      { id: 'U-6', companyId: null, name: 'Sam Rivera', email: 'sam@rigsetgo.com', role: 'Support Agent', status: 'Invited', lastActive: '—', mfa: false, refundLimit: 500 },
      { id: 'U-11', companyId: 'S-1', name: 'Mark Rivera', email: 'mark@atlantaheavyrentals.com', role: 'Supplier Admin', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-12', companyId: 'S-1', name: 'Darnell Brooks', email: 'darnell@atlantaheavyrentals.com', role: 'Dispatcher', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-13', companyId: 'S-1', name: 'Lisa Chen', email: 'lisa@atlantaheavyrentals.com', role: 'Inventory Manager', status: 'Active', lastActive: 'Yesterday', mfa: true },
      { id: 'U-14', companyId: 'S-1', name: 'Priya Patel', email: 'priya@atlantaheavyrentals.com', role: 'Finance Officer', status: 'Active', lastActive: 'Nov 18', mfa: true },
      { id: 'U-21', companyId: 'S-2', name: 'Karen Holt', email: 'karen@peachstatelift.com', role: 'Supplier Admin', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-22', companyId: 'S-2', name: 'Kevin Ross', email: 'kevin@peachstatelift.com', role: 'Dispatcher', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-31', companyId: 'S-3', name: 'Luis Ortega', email: 'luis@southeastskid.com', role: 'Supplier Admin', status: 'Active', lastActive: 'Yesterday', mfa: true },
      { id: 'U-41', companyId: 'S-4', name: 'Ben Carter', email: 'ben@metrocrane.com', role: 'Supplier Admin', status: 'Active', lastActive: 'Nov 18', mfa: true },
      { id: 'U-51', companyId: 'S-5', name: 'Tasha Green', email: 'tasha@gadirtworks.com', role: 'Supplier Admin', status: 'Active', lastActive: 'Nov 14', mfa: true },
      { id: 'U-61', companyId: 'S-6', name: 'Greg Moss', email: 'greg@buckheadtool.com', role: 'Supplier Admin', status: 'Suspended', lastActive: 'Nov 2', mfa: true, statusReason: 'Company suspended' },
      { id: 'U-81', companyId: 'S-8', name: 'Joy Park', email: 'joy@gwinnettcompact.com', role: 'Supplier Admin', status: 'Active', lastActive: 'Today', mfa: false },
      { id: 'U-101', companyId: 'C-1', name: 'James Wilson', email: 'james@turnerconstruction.com', role: 'Contractor Admin', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-102', companyId: 'C-1', name: 'Michael Anderson', email: 'michael@turnerconstruction.com', role: 'Buyer', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-103', companyId: 'C-1', name: 'Sarah Thompson', email: 'sarah@turnerconstruction.com', role: 'Finance', status: 'Active', lastActive: 'Yesterday', mfa: true },
      { id: 'U-201', companyId: 'C-2', name: 'Carla James', email: 'carla@newsouth.com', role: 'Contractor Admin', status: 'Active', lastActive: 'Nov 19', mfa: true },
      { id: 'U-301', companyId: 'C-3', name: 'Ryan Choate', email: 'ryan@choateco.com', role: 'Contractor Admin', status: 'Active', lastActive: 'Today', mfa: true },
      { id: 'U-401', companyId: 'C-4', name: 'Eric Morton', email: 'eric@robinsmorton.com', role: 'Contractor Admin', status: 'Active', lastActive: 'Nov 17', mfa: true },
      { id: 'U-501', companyId: 'C-5', name: 'Hannah Holder', email: 'hannah@holder.com', role: 'Contractor Admin', status: 'Active', lastActive: 'Nov 12', mfa: true },
      { id: 'U-601', companyId: 'C-6', name: 'Will Batson', email: 'will@batsoncook.com', role: 'Contractor Admin', status: 'Active', lastActive: 'Nov 19', mfa: true },
      { id: 'U-701', companyId: 'C-7', name: 'Tom Gorrie', email: 'tom@brasfieldgorrie.com', role: 'Contractor Admin', status: 'Suspended', lastActive: 'Nov 15', mfa: true, statusReason: 'Company suspended' },
    ],
    listings: [
      { id: 'L-101', supplierId: 'S-1', name: 'CAT 320 Excavator', category: 'Excavators', units: 3, daily: 450, photo: 'images/excavator-sunset.jpg', status: 'Published', submitted: '2026-09-15' },
      { id: 'L-102', supplierId: 'S-1', name: 'Komatsu PC210 Excavator', category: 'Excavators', units: 2, daily: 420, photo: 'images/excavator-dusk.jpg', status: 'Published', submitted: '2026-09-15' },
      { id: 'L-103', supplierId: 'S-1', name: 'Volvo L120H Wheel Loader', category: 'Loaders', units: 3, daily: 380, photo: 'images/wheel-loaders.jpg', status: 'Published', submitted: '2026-09-16' },
      { id: 'L-105', supplierId: 'S-1', name: 'Liebherr RL 66 Pipelayer', category: 'Pipelayers', units: 2, daily: 890, photo: 'images/pipelayers.jpg', status: 'Published', submitted: '2026-09-20' },
      { id: 'L-108', supplierId: 'S-1', name: 'Komatsu PC88 Mini Excavator', category: 'Mini excavators', units: 1, daily: 260, photo: 'images/excavator-sky.jpg', status: 'Under review', flag: 'New listing', submitted: '2026-11-19' },
      { id: 'L-201', supplierId: 'S-2', name: 'JLG 600S Boom Lift', category: 'Boom lifts', units: 4, daily: 340, photo: 'images/excavator-banner.jpg', status: 'Published', submitted: '2026-09-24' },
      { id: 'L-202', supplierId: 'S-2', name: 'Genie GS-3246 Scissor Lift', category: 'Scissor lifts', units: 6, daily: 95, photo: 'images/road-roller.jpg', status: 'Under review', flag: 'Changed', flagNote: 'Daily rate changed from $310 to $95. Please check it is correct.', submitted: '2026-11-19' },
      { id: 'L-301', supplierId: 'S-3', name: 'Bobcat S650 Skid Steer', category: 'Skid steers', units: 2, daily: 290, photo: 'images/wheel-loaders.jpg', status: 'Published', flag: 'Reported', flagNote: 'Reported by Turner Construction: “The photos show a different model (S590).”', submitted: '2026-10-05' },
      { id: 'L-302', supplierId: 'S-3', name: 'Bobcat T76 Track Loader', category: 'Skid steers', units: 1, daily: 380, photo: 'images/excavator-sky.jpg', status: 'Under review', flag: 'New listing', submitted: '2026-11-18' },
      { id: 'L-303', supplierId: 'S-3', name: 'CAT D6 Dozer', category: 'Dozers', units: 1, daily: 980, photo: 'images/dump-truck.jpg', status: 'Published', submitted: '2026-10-06' },
      { id: 'L-304', supplierId: 'S-3', name: 'CAT D6 Dozer (copy)', category: 'Dozers', units: 1, daily: 980, photo: 'images/dump-truck.jpg', status: 'Published', flag: 'Reported', flagNote: 'Reported by our team: looks like a duplicate of L-303.', submitted: '2026-11-10' },
      { id: 'L-601', supplierId: 'S-6', name: 'Hitachi ZX350 Excavator', category: 'Excavators', units: 1, daily: 520, photo: 'images/excavator-dusk.jpg', status: 'Taken down', reason: 'Supplier suspended', submitted: '2026-10-01' },
    ],
    storefrontChanges: [
      { id: 'SC-1', supplierId: 'S-2', field: 'Business name', from: 'Peach State Lift & Access', to: 'Peach State Equipment Group', at: '2026-11-19 14:22', status: 'Waiting' },
      { id: 'SC-2', supplierId: 'S-3', field: 'Phone', from: '(404) 555-0121', to: '(678) 555-0199', at: '2026-11-19 22:16', status: 'Waiting' },
      { id: 'SC-3', supplierId: 'S-1', field: 'Email', from: 'info@atlantaheavyrentals.com', to: 'office@atlantaheavyrentals.com', at: '2026-11-04 09:00', status: 'Approved' },
    ],
    bookings: [
      bk({ id: 'RSG-10482', contractorId: 'C-1', supplierId: 'S-1', listingId: 'L-101', unit: 'U-12', start: '2026-11-18', end: '2026-12-01', rental: 6200, jobsite: '1180 Peachtree St NE, Atlanta', status: 'Active', timeline: [{ time: '2026-11-12 09:14', text: 'Booked and paid by Michael Anderson (Turner Construction)' }, { time: '2026-11-18 08:05', text: 'Delivered. Ticket signed by Dave Collins' }] }),
      bk({ id: 'RSG-10484', contractorId: 'C-4', supplierId: 'S-1', listingId: 'L-103', unit: 'U-33', start: '2026-11-10', end: '2026-11-23', rental: 3700, delivery: 0, payment: 'On credit', method: 'Company credit · Net 30', status: 'Active' }),
      bk({ id: 'RSG-10490', contractorId: 'C-3', supplierId: 'S-2', listingId: 'L-201', unit: 'U-2', start: '2026-11-20', end: '2026-11-27', rental: 2380, method: 'Card · PayPal', jobsite: '600 W Peachtree St, Atlanta', status: 'Out for delivery' }),
      bk({ id: 'RSG-10491', contractorId: 'C-2', supplierId: 'S-1', listingId: 'L-102', unit: 'U-21', start: '2026-11-20', end: '2026-12-04', rental: 5880, status: 'Confirmed' }),
      bk({ id: 'RSG-10495', contractorId: 'C-2', supplierId: 'S-1', listingId: 'L-101', unit: 'U-14', start: '2026-11-24', end: '2026-12-08', rental: 5200, payment: 'Pending', method: 'Bank transfer (ACH) · Stripe', status: 'Pending payment' }),
      bk({ id: 'RSG-10497', contractorId: 'C-1', supplierId: 'S-1', listingId: 'L-105', unit: 'U-51', start: '2026-12-01', end: '2026-12-22', rental: 11600, delivery: 900, deposit: 5000, payment: 'On credit', method: 'Company credit · Net 30', status: 'Confirmed' }),
      bk({ id: 'RSG-10499', contractorId: 'C-7', supplierId: 'S-2', listingId: 'L-201', unit: 'U-3', start: '2026-11-23', end: '2026-11-30', rental: 2380, payment: 'Failed', method: 'Card · Square', status: 'Pending payment' }),
      bk({ id: 'RSG-10503', contractorId: 'C-1', supplierId: 'S-3', listingId: 'L-301', unit: 'U-1', start: '2026-11-20', end: '2026-11-27', rental: 2030, method: 'Card · Square', jobsite: '1180 Peachtree St NE, Atlanta', status: 'Out for delivery' }),
      bk({ id: 'RSG-10470', contractorId: 'C-6', supplierId: 'S-1', listingId: 'L-103', unit: 'U-31', start: '2026-11-03', end: '2026-11-17', rental: 5320, status: 'Returned', dispute: 'Open', timeline: [{ time: '2026-11-03 07:30', text: 'Delivered' }, { time: '2026-11-17 15:10', text: 'Returned. Extra charge of $640 suggested (bucket teeth, fuel)' }, { time: '2026-11-18 10:02', text: 'Batson-Cook disputed the extra charge' }] }),
      bk({ id: 'RSG-10476', contractorId: 'C-3', supplierId: 'S-1', listingId: 'L-101', unit: 'U-13', start: '2026-11-06', end: '2026-11-20', rental: 6200, status: 'Return requested' }),
      bk({ id: 'RSG-10468', contractorId: 'C-5', supplierId: 'S-1', listingId: 'L-102', unit: 'U-22', start: '2026-11-08', end: '2026-11-15', rental: 2940, status: 'Cancelled', payment: 'Refunded', refund: 'Refunded', cancelReason: 'Project delayed by the city permit office', timeline: [{ time: '2026-11-07 16:00', text: 'Cancelled by Holder Construction. Full refund under the Standard policy' }] }),
      bk({ id: 'RSG-10461', contractorId: 'C-4', supplierId: 'S-2', listingId: 'L-201', unit: 'U-1', start: '2026-11-02', end: '2026-11-12', rental: 3400, method: 'Bank transfer (ACH) · Stripe', status: 'Completed', payout: 'Scheduled' }),
      bk({ id: 'RSG-10455', contractorId: 'C-1', supplierId: 'S-1', listingId: 'L-102', unit: 'U-21', start: '2026-10-28', end: '2026-11-11', rental: 5880, status: 'Completed', payout: 'Scheduled' }),
      bk({ id: 'RSG-10440', contractorId: 'C-5', supplierId: 'S-3', listingId: 'L-303', unit: 'U-1', start: '2026-10-25', end: '2026-11-08', rental: 13720, delivery: 600, status: 'Completed', payout: 'Paid' }),
      bk({ id: 'RSG-10410', contractorId: 'C-6', supplierId: 'S-1', listingId: 'L-101', unit: 'U-12', start: '2026-10-12', end: '2026-10-19', rental: 3150, delivery: 0, status: 'Completed', payout: 'Failed' }),
    ],
    jobs: [
      { id: 'JOB-301', bookingId: 'RSG-10490', type: 'Delivery', window: '8:00 – 10:00 AM', driver: 'Kevin Ross', status: 'On the way', progress: 62 },
      { id: 'JOB-311', bookingId: 'RSG-10503', type: 'Delivery', window: '9:00 – 11:00 AM', driver: 'Southeast Skid driver', status: 'On the way', progress: 35, late: 'About 40 minutes late: traffic on I-285' },
      { id: 'JOB-302', bookingId: 'RSG-10491', type: 'Delivery', window: '10:00 AM – 12:00 PM', driver: 'Tom Alvarez', status: 'Scheduled', progress: 0 },
      { id: 'JOB-303', bookingId: 'RSG-10476', type: 'Pickup', window: '1:00 – 3:00 PM', driver: 'Darnell Brooks', status: 'Scheduled', progress: 0 },
      { id: 'JOB-299', bookingId: 'RSG-10482', type: 'Delivery', window: '7:00 – 9:00 AM', driver: 'Darnell Brooks', status: 'Done', progress: 100, ticket: { photos: 6, fuel: 'Full', meter: 4210, signedBy: 'Dave Collins', idMatches: true } },
      { id: 'JOB-288', bookingId: 'RSG-10470', type: 'Pickup', window: '2:00 – 4:00 PM', driver: 'Darnell Brooks', status: 'Done', progress: 100, ticket: { photos: 8, fuel: '1/4', meter: 5133, signedBy: 'Will Batson', idMatches: true, note: 'Two bucket teeth broken. Fuel 1/4 (delivered full).' } },
    ],
    docs: [
      { id: 'D-1', companyId: 'S-4', name: 'Business license', file: 'metro-crane-license.pdf', uploaded: '2026-11-18', expires: '2027-06-30', status: 'Under review' },
      { id: 'D-2', companyId: 'S-4', name: 'Certificate of insurance', file: 'metro-crane-coi.pdf', uploaded: '2026-11-18', expires: '2027-03-31', status: 'Under review' },
      { id: 'D-3', companyId: 'S-4', name: 'Tax ID (W-9)', file: 'metro-crane-w9.pdf', uploaded: '2026-11-18', expires: '2030-12-31', status: 'Under review' },
      { id: 'D-4', companyId: 'S-5', name: 'Certificate of insurance', file: 'gdw-coi-2025.pdf', uploaded: '2026-11-12', expires: '2026-10-31', status: 'Rejected', reason: 'The certificate expired on Oct 31, 2026.' },
      { id: 'D-5', companyId: 'S-5', name: 'Business license', file: 'gdw-license.pdf', uploaded: '2026-11-12', expires: '2027-12-31', status: 'Accepted' },
      { id: 'D-6', companyId: 'S-1', listingId: 'L-105', name: 'Lift inspection certificate', file: 'rl66-lift-2025.pdf', uploaded: '2025-11-10', expires: '2026-11-15', status: 'Expired' },
      { id: 'D-7', companyId: 'S-1', listingId: 'L-101', name: 'Annual inspection certificate', file: 'cat320-annual.pdf', uploaded: '2025-12-01', expires: '2026-12-05', status: 'Expiring soon' },
      { id: 'D-8', companyId: 'S-2', listingId: 'L-201', name: 'Annual inspection certificate', file: 'jlg600s-annual-2026.pdf', uploaded: '2026-11-19', expires: '2027-11-18', status: 'Under review' },
      { id: 'D-9', companyId: 'S-3', name: 'Certificate of insurance', file: 'ses-coi.pdf', uploaded: '2025-12-02', expires: '2026-12-02', status: 'Expiring soon' },
      { id: 'D-10', companyId: 'S-1', name: 'Business license', file: 'ahr-license.pdf', uploaded: '2026-09-02', expires: '2027-08-31', status: 'Accepted' },
      { id: 'D-11', companyId: 'S-8', name: 'Business license', file: 'gcr-license.pdf', uploaded: '2026-11-20', expires: '2027-11-30', status: 'Under review' },
      { id: 'D-12', companyId: 'S-8', name: 'Certificate of insurance', file: 'gcr-coi.pdf', uploaded: '2026-11-20', expires: '2027-05-31', status: 'Under review' },
      { id: 'D-13', companyId: 'C-1', name: 'Contractor certificate of insurance', file: 'turner-coi.pdf', uploaded: '2026-09-11', expires: '2027-09-10', status: 'Accepted' },
      { id: 'D-14', companyId: 'S-3', listingId: 'L-302', name: 'Annual inspection certificate', file: 't76-annual.pdf', uploaded: '2026-11-18', expires: '2027-11-17', status: 'Under review' },
    ],
    cases: [
      { id: 'CASE-501', bookingId: 'RSG-10503', type: 'Late delivery', subject: 'Skid steer still not on site', raisedBy: 'Turner Construction', opened: '2026-11-20 10:40', status: 'New', priority: 'High', evidence: [],
        messages: [{ from: 'Michael Anderson (Turner Construction)', side: 'contractor', text: 'The Bobcat was due by 11 AM. My crew is waiting. Please tell me when it will arrive.', time: '2026-11-20 10:40' }] },
      { id: 'CASE-498', bookingId: 'RSG-10470', type: 'Dispute', subject: 'Extra charge of $640 disputed', raisedBy: 'Batson-Cook', opened: '2026-11-18 10:02', status: 'Assigned', assignee: 'Angela Brooks', priority: 'Normal', evidence: ['Delivery ticket (6 photos)', 'Return ticket (8 photos)', 'Fuel receipt'],
        messages: [
          { from: 'Will Batson (Batson-Cook)', side: 'contractor', text: 'The bucket teeth were already worn when the loader arrived. We do not agree to pay $640.', time: '2026-11-18 10:02' },
          { from: 'Mark Rivera (Atlanta Heavy Rentals)', side: 'supplier', text: 'Our delivery photos show the teeth were fine. The return photos show two broken teeth and the fuel at 1/4.', time: '2026-11-18 13:15' },
          { from: 'Angela Brooks', side: 'staff', text: 'Delivery photos 3 and 4 show the teeth in good shape. Leaning towards the supplier on the teeth; fuel is clear.', time: '2026-11-19 09:00', internal: true },
        ] },
      { id: 'CASE-495', bookingId: 'RSG-10482', type: 'Breakdown', subject: 'Hydraulic hose burst on the boom', raisedBy: 'Turner Construction', opened: '2026-11-19 15:30', status: 'Waiting on customer', assignee: 'Marcus Lee', priority: 'High', evidence: ['Photo of the hose'],
        messages: [
          { from: 'Michael Anderson (Turner Construction)', side: 'contractor', text: 'Hydraulic hose burst. Machine stopped.', time: '2026-11-19 15:30' },
          { from: 'Marcus Lee', side: 'staff', text: 'Atlanta Heavy Rentals is sending a mechanic tomorrow 8 AM. Can someone on site meet him?', time: '2026-11-19 16:05' },
        ] },
      { id: 'CASE-502', bookingId: 'RSG-10495', type: 'Billing', subject: 'Bank transfer still pending', raisedBy: 'New South Construction', opened: '2026-11-20 08:15', status: 'New', priority: 'Normal', evidence: [],
        messages: [{ from: 'Carla James (New South Construction)', side: 'contractor', text: 'We sent the bank transfer on Nov 19. Will the booking still start on Nov 24?', time: '2026-11-20 08:15' }] },
      { id: 'CASE-490', bookingId: 'RSG-10468', type: 'Billing', subject: 'When will our refund arrive?', raisedBy: 'Holder Construction', opened: '2026-11-08 11:00', status: 'Resolved', assignee: 'Angela Brooks', priority: 'Normal', evidence: [], resolution: 'Full refund sent on Nov 8. Banks take 5–10 days.',
        messages: [{ from: 'Hannah Holder (Holder Construction)', side: 'contractor', text: 'When will the refund arrive?', time: '2026-11-08 11:00' }, { from: 'Angela Brooks', side: 'staff', text: 'The refund was sent today. Your bank should show it within 5 to 10 working days.', time: '2026-11-08 11:40' }] },
    ],
    reviews: [
      { id: 'R-1', bookingId: 'RSG-10455', contractorId: 'C-1', supplierId: 'S-1', stars: 5, accuracy: 5, delivery: 5, service: 5, comment: 'Machine exactly as listed, delivered early. Will book again.', date: '2026-11-12', status: 'Published' },
      { id: 'R-2', bookingId: 'RSG-10468', contractorId: 'C-5', supplierId: 'S-1', stars: 2, accuracy: 2, delivery: 2, service: 2, comment: 'Terrible experience, machine never showed up and nobody called us.', date: '2026-11-09', status: 'Reported', report: { by: 'Atlanta Heavy Rentals', reason: 'This booking was cancelled by the contractor before delivery. The review is about something that did not happen.', at: '2026-11-10 09:30' } },
      { id: 'R-3', bookingId: 'RSG-10461', contractorId: 'C-4', supplierId: 'S-2', stars: 4, accuracy: 4, delivery: 5, service: 4, comment: 'Good lift, driver was helpful.', date: '2026-11-13', status: 'Published' },
      { id: 'R-4', bookingId: 'RSG-10440', contractorId: 'C-5', supplierId: 'S-3', stars: 1, accuracy: 2, delivery: 1, service: 1, comment: 'Late again. These guys are clowns and their dispatcher is an idiot.', date: '2026-11-10', status: 'Reported', report: { by: 'Southeast Skid Rentals', reason: 'Offensive language about our staff.', at: '2026-11-11 08:00' } },
      { id: 'R-5', bookingId: 'RSG-10410', contractorId: 'C-6', supplierId: 'S-1', stars: 4, accuracy: 5, delivery: 4, service: 4, comment: 'Solid machine. Pickup was a day late.', date: '2026-10-21', status: 'Published' },
    ],
    payments: [
      { id: 'PAY-9012', bookingId: 'RSG-10482', companyId: 'C-1', method: 'Card', provider: 'Stripe', amount: 6822, refunded: 0, date: '2026-11-12', status: 'Paid' },
      { id: 'PAY-9015', bookingId: 'RSG-10490', companyId: 'C-3', method: 'Card', provider: 'PayPal', amount: 2773, refunded: 0, date: '2026-11-17', status: 'Paid' },
      { id: 'PAY-9016', bookingId: 'RSG-10491', companyId: 'C-2', method: 'Card', provider: 'Stripe', amount: 6483, refunded: 0, date: '2026-11-18', status: 'Paid' },
      { id: 'PAY-9018', bookingId: 'RSG-10495', companyId: 'C-2', method: 'ACH', provider: 'Stripe', amount: 5762, refunded: 0, date: '2026-11-19', status: 'Pending' },
      { id: 'PAY-9019', bookingId: 'RSG-10499', companyId: 'C-7', method: 'Card', provider: 'Square', amount: 2773, refunded: 0, date: '2026-11-19', status: 'Failed', failReason: 'Card declined: insufficient funds' },
      { id: 'PAY-9020', bookingId: 'RSG-10503', companyId: 'C-1', method: 'Card', provider: 'Square', amount: 2402, refunded: 0, date: '2026-11-19', status: 'Paid' },
      { id: 'PAY-9002', bookingId: 'RSG-10470', companyId: 'C-6', method: 'Card', provider: 'Stripe', amount: 5889, refunded: 0, date: '2026-11-02', status: 'Paid' },
      { id: 'PAY-9005', bookingId: 'RSG-10476', companyId: 'C-3', method: 'Card', provider: 'Stripe', amount: 6822, refunded: 0, date: '2026-11-05', status: 'Paid' },
      { id: 'PAY-9001', bookingId: 'RSG-10468', companyId: 'C-5', method: 'Card', provider: 'Stripe', amount: 3366, refunded: 3366, date: '2026-11-01', status: 'Refunded' },
      { id: 'PAY-8995', bookingId: 'RSG-10461', companyId: 'C-4', method: 'ACH', provider: 'Stripe', amount: 3854, refunded: 0, date: '2026-10-29', status: 'Paid' },
      { id: 'PAY-8990', bookingId: 'RSG-10455', companyId: 'C-1', method: 'Card', provider: 'Stripe', amount: 6483, refunded: 0, date: '2026-10-26', status: 'Paid' },
      { id: 'PAY-8981', bookingId: 'RSG-10440', companyId: 'C-5', method: 'Card', provider: 'Square', amount: 15423, refunded: 0, date: '2026-10-22', status: 'Paid' },
    ],
    payouts: [
      { id: 'PO-1120', supplierId: 'S-1', date: '2026-11-25', gross: 6130, fees: 736, adjustment: 0, amount: 5394, bookings: ['RSG-10455'], status: 'Scheduled', reconciled: false, providerRef: 'st_po_88123' },
      { id: 'PO-1121', supplierId: 'S-2', date: '2026-11-25', gross: 3650, fees: 438, adjustment: 0, amount: 3212, bookings: ['RSG-10461'], status: 'Scheduled', reconciled: false, providerRef: 'pp_po_55102' },
      { id: 'PO-1122', supplierId: 'S-3', date: '2026-11-22', gross: 4200, fees: 504, adjustment: 0, amount: 3696, bookings: ['RSG-10444'], status: 'On hold', reason: 'Bank details changed on Nov 19. Check with the supplier before paying.', reconciled: false, providerRef: 'sq_po_31907' },
      { id: 'PO-1113', supplierId: 'S-1', date: '2026-11-18', gross: 11205, fees: 1345, adjustment: 0, amount: 9860, bookings: ['RSG-10440A'], status: 'Paid', reconciled: true, providerRef: 'st_po_87990' },
      { id: 'PO-1110', supplierId: 'S-3', date: '2026-11-15', gross: 14320, fees: 1718, adjustment: 0, amount: 12602, bookings: ['RSG-10440'], status: 'Paid', reconciled: true, providerRef: 'sq_po_31650' },
      { id: 'PO-1106', supplierId: 'S-1', date: '2026-11-11', gross: 12773, fees: 1533, adjustment: -350, amount: 10890, bookings: ['RSG-10432', 'RSG-10428'], status: 'Paid', reconciled: false, providerRef: 'st_po_87701', adjustmentNote: 'Recovery: refund to Holder Construction after payout (RSG-10468)' },
      { id: 'PO-1092', supplierId: 'S-1', date: '2026-10-28', gross: 3580, fees: 430, adjustment: 0, amount: 3150, bookings: ['RSG-10410'], status: 'Failed', reason: 'The bank did not accept the transfer (account details did not match).', reconciled: false, providerRef: 'st_po_86012' },
    ],
    creditApps: [
      { id: 'CA-11', contractorId: 'C-3', requested: 40000, submitted: '2026-11-17', yearsInBusiness: 32, references: ['Sunbelt Rentals', 'Ferguson Supply', 'Lowe’s Pro'], status: 'Under review' },
      { id: 'CA-12', contractorId: 'C-6', requested: 25000, submitted: '2026-11-19', yearsInBusiness: 110, references: ['United Rentals', 'Home Depot Pro'], status: 'Under review' },
      { id: 'CA-07', contractorId: 'C-1', requested: 50000, submitted: '2026-09-12', yearsInBusiness: 120, references: ['Sunbelt Rentals', 'Herc Rentals'], status: 'Approved', terms: 'Net 30', limit: 50000 },
      { id: 'CA-05', contractorId: 'C-2', requested: 60000, submitted: '2026-09-20', yearsInBusiness: 3, references: ['One reference only'], status: 'Declined', reason: 'Too new to approve this limit. Please apply again after 6 months of rentals.' },
    ],
    creditAccounts: [
      { contractorId: 'C-1', terms: 'Net 30', limit: 50000, status: 'Good standing', notes: [] },
      { contractorId: 'C-4', terms: 'Net 30', limit: 20000, status: 'Good standing', notes: [] },
      { contractorId: 'C-7', terms: 'Net 60', limit: 30000, status: 'Paused', pauseReason: 'Invoice INV-23801 is more than 60 days overdue', notes: [{ time: '2026-11-10 11:00', text: 'Called Tom Gorrie. Promised payment by Nov 15. Not received.' }] },
    ],
    invoices: [
      { id: 'INV-24031', contractorId: 'C-1', bookingId: 'RSG-10497', amount: 13250, issued: '2026-11-14', due: '2026-12-14', status: 'Open', reminders: 0 },
      { id: 'INV-23962', contractorId: 'C-1', bookingId: 'RSG-10431', amount: 8713, issued: '2026-10-14', due: '2026-11-13', status: 'Overdue', reminders: 2 },
      { id: 'INV-24010', contractorId: 'C-4', bookingId: 'RSG-10484', amount: 3922, issued: '2026-11-10', due: '2026-12-10', status: 'Open', reminders: 0 },
      { id: 'INV-23801', contractorId: 'C-7', bookingId: 'RSG-10388', amount: 18400, issued: '2026-07-19', due: '2026-09-17', status: 'Overdue', reminders: 5 },
      { id: 'INV-23720', contractorId: 'C-1', bookingId: 'RSG-10402', amount: 6420, issued: '2026-09-28', due: '2026-10-28', status: 'Paid', reminders: 0 },
    ],
    categories: [
      { id: 'CAT-1', name: 'Excavators', docs: ['Annual inspection certificate'], specs: ['Operating weight', 'Max dig depth', 'Bucket size'], active: true },
      { id: 'CAT-2', name: 'Mini excavators', docs: ['Annual inspection certificate'], specs: ['Operating weight', 'Max dig depth'], active: true },
      { id: 'CAT-3', name: 'Loaders', docs: ['Annual inspection certificate'], specs: ['Bucket capacity', 'Operating weight'], active: true },
      { id: 'CAT-4', name: 'Skid steers', docs: ['Annual inspection certificate'], specs: ['Rated operating capacity', 'Horsepower'], active: true },
      { id: 'CAT-5', name: 'Dozers', docs: ['Annual inspection certificate'], specs: ['Blade width', 'Operating weight'], active: true },
      { id: 'CAT-6', name: 'Boom lifts', docs: ['Annual inspection certificate', 'Operator certificate'], specs: ['Platform height', 'Platform capacity'], active: true },
      { id: 'CAT-7', name: 'Scissor lifts', docs: ['Annual inspection certificate'], specs: ['Platform height', 'Indoor or outdoor'], active: true },
      { id: 'CAT-8', name: 'Pipelayers', docs: ['Lift inspection certificate', 'Operator certificate'], specs: ['Lift capacity', 'Boom length'], active: true },
      { id: 'CAT-9', name: 'Compaction', docs: ['Annual inspection certificate'], specs: ['Drum width', 'Operating weight'], active: true },
      { id: 'CAT-10', name: 'Dump trucks', docs: ['Annual inspection certificate', 'DOT registration'], specs: ['Payload', 'Body type'], active: true },
      { id: 'CAT-11', name: 'Trenchers', docs: ['Annual inspection certificate'], specs: ['Trench depth', 'Trench width'], active: false },
    ],
    fees: [
      { id: 'FV-2', commission: 12, serviceFee: 0, holdMinutes: 15, quoteHours: 48, payoutRule: 'Weekly on Wednesday, for rentals finished at least 3 days earlier', from: '2026-10-01', by: 'Nick', note: 'Lower fee to attract more suppliers' },
      { id: 'FV-1', commission: 15, serviceFee: 0, holdMinutes: 15, quoteHours: 48, payoutRule: 'Weekly on Wednesday, for rentals finished at least 3 days earlier', from: '2026-06-01', by: 'Nick', note: 'Launch settings' },
    ],
    policies: [
      { id: 'P-1', name: 'Flexible', text: 'Free cancellation until 24 hours before the start. After that, one day’s rental is charged.' },
      { id: 'P-2', name: 'Standard', text: 'Free cancellation until 72 hours before the start. After that, 50% of the rental is charged.' },
      { id: 'P-3', name: 'Strict', text: 'Free cancellation until 7 days before the start. After that, the rental is not refunded.' },
    ],
    roles: [
      { id: 'super', name: 'Super Admin', locked: true, description: 'Everything, including staff, fees, policies, feature switches and audit history.', sections: SECTIONS, refundLimit: 0 },
      { id: 'support', name: 'Support Agent', locked: true, description: 'Handles assigned support cases and disputes. Refunds only up to their limit.', sections: ['Dashboard', 'Companies & Users', 'Bookings Oversight', 'Deliveries & Tracking', 'Support & Disputes', 'Payments & Refunds'], refundLimit: 500 },
      { id: 'compliance', name: 'Compliance Officer', locked: true, description: 'Verifies suppliers, reviews documents, moderates listings and reviews.', sections: ['Dashboard', 'Supplier Verification', 'Companies & Users', 'Listings Moderation', 'Categories & Catalog', 'Compliance Documents', 'Reviews Moderation', 'Audit History'], refundLimit: 0 },
      { id: 'finance', name: 'Finance Officer', locked: true, description: 'Payments, refunds, payouts, reconciliation, credit accounts and collections.', sections: ['Dashboard', 'Companies & Users', 'Bookings Oversight', 'Payments & Refunds', 'Payouts & Reconciliation', 'Credit & Collections', 'Reports & Exports', 'Audit History'], refundLimit: 5000 },
    ],
    alerts: [
      { id: 'AL-1', type: 'Bank change', companyId: 'S-3', text: 'Southeast Skid Rentals changed their payout bank on Nov 19 at 10:14 PM, then changed their phone number.', at: '2026-11-19 22:16', status: 'Payouts held' },
      { id: 'AL-2', type: 'Failed payments', companyId: 'C-7', text: 'Brasfield & Gorrie had 2 card payments declined this week.', at: '2026-11-19 18:00', status: 'Open' },
      { id: 'AL-3', type: 'Many cancellations', companyId: 'S-6', text: 'Buckhead Tool & Equipment missed 3 deliveries in October.', at: '2026-11-01 09:00', status: 'Cleared' },
    ],
    settings: {
      features: { 'AI search for contractors': true, 'Instant booking': true, 'Company credit (Net 30–60)': true, 'Live delivery tracking': true, 'Text message (SMS) alerts': true, 'New supplier sign-ups': true },
      serviceArea: ['Fulton', 'DeKalb', 'Cobb', 'Gwinnett', 'Clayton', 'Cherokee', 'Henry', 'Forsyth'],
      templates: [
        { id: 'T-1', name: 'Booking confirmed', channel: 'Email', text: 'Your booking {booking} for {machine} is confirmed for {dates}.' },
        { id: 'T-2', name: 'Delivery on the way', channel: 'SMS', text: 'RigSetGo: your {machine} is on the way. Arriving about {eta}. Track it: {link}' },
        { id: 'T-3', name: 'Document expiring', channel: 'Email', text: 'Your {document} expires on {date}. Upload a new one to keep bookings open.' },
        { id: 'T-4', name: 'Payout sent', channel: 'Email', text: 'We sent {amount} to your bank ending {last4}.' },
        { id: 'T-5', name: 'Invoice overdue', channel: 'Email', text: 'Invoice {invoice} for {amount} was due on {date}. Please pay to keep your credit open.' },
      ],
    },
    notifications: [
      { id: 'N-1', text: 'New supplier application: Gwinnett Compact Rentals', time: '7:45 AM', read: false, link: '/verification/S-8' },
      { id: 'N-2', text: 'Metro Crane & Rigging uploaded 3 business documents for review', time: '7:30 AM', read: false, link: '/verification/S-4' },
      { id: 'N-3', text: 'Lift inspection certificate expired: bookings paused for one machine', time: 'Yesterday', read: false, link: '/compliance?tab=Expiring' },
      { id: 'N-4', text: '2 reviews were reported and need a decision', time: 'Nov 11', read: true, link: '/reviews' },
    ],
    history: [
      { id: 'H-9', time: '2026-11-19 09:00', who: 'Angela Brooks', area: 'Support', text: 'Added an internal note on CASE-498' },
      { id: 'H-8', time: '2026-11-16 10:05', who: 'David Owens', area: 'Credit', text: 'Suspended Brasfield & Gorrie: invoice more than 60 days overdue' },
      { id: 'H-7', time: '2026-11-14 09:20', who: 'Rachel Kim', area: 'Verification', text: 'Asked Georgia Dirt Works Equipment for more information' },
      { id: 'H-6', time: '2026-11-11 08:30', who: 'David Owens', area: 'Payouts', text: 'Recovery of $350 taken from payout PO-1106 (refund after payout)' },
      { id: 'H-5', time: '2026-11-08 11:40', who: 'Angela Brooks', area: 'Support', text: 'Resolved CASE-490' },
      { id: 'H-4', time: '2026-11-02 16:40', who: 'Nick', area: 'Companies', text: 'Suspended Buckhead Tool & Equipment: three missed deliveries' },
      { id: 'H-3', time: '2026-10-24 13:10', who: 'Rachel Kim', area: 'Verification', text: 'Rejected Chattahoochee Machinery: business licence could not be verified' },
      { id: 'H-2', time: '2026-10-01 09:00', who: 'Nick', area: 'Fees', text: 'Fee version FV-2 started: commission 12%' },
      { id: 'H-1', time: '2026-09-14 10:00', who: 'Rachel Kim', area: 'Verification', text: 'Approved Atlanta Heavy Rentals' },
    ],
  };
}
