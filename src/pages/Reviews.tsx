import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { IconStar, IconFlag } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Badge, Empty, ReasonDialog, Stars, Tabs } from '../components/ui';
import { PageHead, SearchBox } from '../components/kit';
import type { Review } from '../data/types';
import { companyName, fmtDate, fmtStamp } from '../data/utils';

type RTab = 'Reported' | 'Published' | 'Decided' | 'All';
const TABS: RTab[] = ['Reported', 'Published', 'Decided', 'All'];
const inTab = (r: Review, t: RTab) => (t === 'All' ? true : t === 'Reported' ? r.status === 'Reported' : t === 'Published' ? r.status === 'Published' || r.status === 'Kept' : r.status === 'Kept' || r.status === 'Removed');

export default function Reviews() {
  const { state, update } = useStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<RTab>((params.get('tab') as RTab) || 'Reported');
  const [q, setQ] = useState('');
  const [act, setAct] = useState<{ type: '' | 'keep' | 'remove'; r?: Review }>({ type: '' });
  const list = state.reviews.filter((r) => inTab(r, tab) && (r.comment + companyName(state, r.contractorId) + companyName(state, r.supplierId) + r.bookingId).toLowerCase().includes(q.toLowerCase()));
  const decide = (r: Review, status: 'Kept' | 'Removed', reason: string) =>
    update(
      (s) => {
        const x = s.reviews.find((y) => y.id === r.id)!;
        x.status = status;
        x.decision = reason;
      },
      {
        history: `${status === 'Kept' ? 'Kept' : 'Removed'} review ${r.id} on ${companyName(state, r.supplierId)}: ${reason}`,
        area: 'Reviews',
        toast: status === 'Kept' ? 'Review kept. Both sides were told.' : 'Review removed. It no longer counts in the rating.',
        tone: status === 'Kept' ? 'info' : 'success',
      },
    );
  return (
    <>
      <PageHead title="Reported reviews" text="Only contractors who finished a rental can leave a review. Suppliers can report a review; you decide to keep it or remove it, with a reason both sides will see." />
      <section className="card">
        <div className="row between wrap">
          <Tabs tabs={TABS} value={tab} onChange={setTab} counts={Object.fromEntries(TABS.map((t) => [t, state.reviews.filter((r) => inTab(r, t)).length]))} />
          <SearchBox value={q} onChange={setQ} placeholder="Words, company or booking" />
        </div>
        {list.length === 0 ? (
          <Empty title={tab === 'Reported' ? 'No reported reviews' : 'No reviews here'} text="Try another tab." icon={<IconStar size={28} />} />
        ) : (
          <div className="col gap-16">
            {list.map((r) => (
              <div key={r.id} className="doc-row">
                <div className="row between wrap top">
                  <div className="col gap-4 grow">
                    <div className="row wrap gap-8">
                      <Stars value={r.stars} />
                      <b>{r.stars}.0</b>
                      <Badge>{r.status}</Badge>
                      <span className="tiny muted">
                        Accuracy {r.accuracy} · Delivery {r.delivery} · Service {r.service}
                      </span>
                    </div>
                    <div>“{r.comment}”</div>
                    <div className="small muted">
                      {companyName(state, r.contractorId)} about <Link to={`/companies/${r.supplierId}`}>{companyName(state, r.supplierId)}</Link> · {fmtDate(r.date)} · booking {r.bookingId}
                    </div>
                    {r.report && (
                      <div className="note-box small">
                        <IconFlag size={14} style={{ verticalAlign: -2 }} /> <b>Reported by {r.report.by}</b> on {fmtStamp(r.report.at)}: {r.report.reason}
                      </div>
                    )}
                    {r.decision && <div className="small muted">Decision: {r.decision}</div>}
                  </div>
                  <div className="row gap-8">
                    {r.status === 'Reported' && (
                      <button className="btn btn-sm btn-secondary" onClick={() => setAct({ type: 'keep', r })}>
                        Keep review
                      </button>
                    )}
                    {(r.status === 'Reported' || r.status === 'Published' || r.status === 'Kept') && (
                      <button className="btn btn-sm btn-danger" onClick={() => setAct({ type: 'remove', r })}>
                        Remove review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <div className="banner info small">Public replies from suppliers are not part of this version (still to confirm with the client).</div>
      {act.type === 'keep' && act.r && (
        <ReasonDialog
          title="Keep this review?"
          text="The review stays on the supplier’s storefront. The supplier will see your reason."
          options={['Honest opinion about a real rental', 'No rule broken', 'Other']}
          confirmLabel="Keep review"
          onConfirm={(reason) => decide(act.r!, 'Kept', reason)}
          onClose={() => setAct({ type: '' })}
        />
      )}
      {act.type === 'remove' && act.r && (
        <ReasonDialog
          title="Remove this review?"
          text="It disappears from the storefront and no longer counts in the rating. The contractor will see your reason."
          options={['Offensive or abusive language', 'About something that did not happen', 'Personal information', 'Spam or advertising', 'Other']}
          confirmLabel="Remove review"
          danger
          onConfirm={(reason) => decide(act.r!, 'Removed', reason)}
          onClose={() => setAct({ type: '' })}
        />
      )}
    </>
  );
}
