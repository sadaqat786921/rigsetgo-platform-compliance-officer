import { useState } from 'react';
import { IconPlus, IconX, IconCategory } from '@tabler/icons-react';
import { useStore } from '../store/store';
import { Badge, ConfirmDialog, Empty, Field, Modal } from '../components/ui';
import { PageHead, SearchBox } from '../components/kit';
import type { Category } from '../data/types';

function ChipEditor({ label, hint, items, onChange, placeholder }: { label: string; hint: string; items: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [v, setV] = useState('');
  const add = () => {
    const t = v.trim();
    if (!t || items.some((i) => i.toLowerCase() === t.toLowerCase())) return setV('');
    onChange([...items, t]);
    setV('');
  };
  return (
    <Field label={label} hint={hint}>
      <div className="row wrap gap-8">
        {items.map((i) => (
          <span key={i} className="chip">
            {i}
            <button type="button" aria-label={`Remove ${i}`} onClick={() => onChange(items.filter((x) => x !== i))}>
              <IconX size={14} />
            </button>
          </span>
        ))}
      </div>
      <div className="row">
        <input
          className="input grow"
          value={v}
          placeholder={placeholder}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn btn-secondary" onClick={add}>
          Add
        </button>
      </div>
    </Field>
  );
}

function CategoryModal({ cat, onClose }: { cat?: Category; onClose: () => void }) {
  const { state, update } = useStore();
  const [name, setName] = useState(cat?.name ?? '');
  const [docs, setDocs] = useState<string[]>(cat?.docs ?? ['Annual inspection certificate']);
  const [specs, setSpecs] = useState<string[]>(cat?.specs ?? []);
  const [err, setErr] = useState<Record<string, string>>({});
  const save = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = 'Enter a category name.';
    else if (state.categories.some((c) => c.id !== cat?.id && c.name.toLowerCase() === name.trim().toLowerCase())) e.name = 'A category with this name already exists.';
    if (specs.length === 0) e.specs = 'Add at least one detail field, for example “Operating weight”.';
    setErr(e);
    if (Object.keys(e).length) return;
    update(
      (s) => {
        if (cat) {
          const x = s.categories.find((c) => c.id === cat.id)!;
          s.listings.filter((l) => l.category === x.name).forEach((l) => (l.category = name.trim()));
          Object.assign(x, { name: name.trim(), docs, specs });
        } else s.categories.push({ id: `CAT-${s.categories.length + 1}${Date.now() % 100}`, name: name.trim(), docs, specs, active: true });
      },
      { history: `${cat ? 'Changed' : 'Added'} category “${name.trim()}” (documents: ${docs.join(', ') || 'none'})`, area: 'Catalog', toast: cat ? 'Category saved' : 'Category added' },
    );
    onClose();
  };
  return (
    <Modal
      title={cat ? `Change ${cat.name}` : 'Add a category'}
      sub="Suppliers choose a category when they list a machine. The documents below are asked for every machine in it."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save}>
            {cat ? 'Save changes' : 'Add category'}
          </button>
        </>
      }
    >
      <Field label="Category name" error={err.name}>
        <input className={`input ${err.name ? 'invalid' : ''}`} value={name} onChange={(e) => setName(e.target.value)} placeholder="For example: Telehandlers" autoFocus />
      </Field>
      <ChipEditor label="Required documents" hint="Asked for every machine in this category. Listings cannot be published without them." items={docs} onChange={setDocs} placeholder="For example: Operator certificate" />
      <ChipEditor label="Detail fields" hint="Shown on the listing and used in search filters." items={specs} onChange={setSpecs} placeholder="For example: Lift height" />
      {err.specs && <span className="error">{err.specs}</span>}
      {cat && <div className="banner info small">Changes apply to new listings and to listings when they are next edited. Machines already live stay live.</div>}
    </Modal>
  );
}

export default function Catalog() {
  const { state, update } = useStore();
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<Category | 'new' | null>(null);
  const [toggle, setToggle] = useState<Category | null>(null);
  const list = state.categories.filter((c) => (c.name + c.docs.join(' ') + c.specs.join(' ')).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHead
        title="Equipment categories, documents and details"
        text="The list of machine types suppliers can choose from, the documents each type needs, and the details shown on each listing."
        actions={
          <button className="btn btn-primary" onClick={() => setEdit('new')}>
            <IconPlus size={18} /> Add category
          </button>
        }
      />
      <section className="card">
        <div className="row between wrap">
          <span className="muted small">
            {state.categories.filter((c) => c.active).length} active · {state.categories.filter((c) => !c.active).length} switched off
          </span>
          <SearchBox value={q} onChange={setQ} placeholder="Category, document or detail" />
        </div>
        {list.length === 0 ? (
          <Empty title="No categories found" icon={<IconCategory size={28} />} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Required documents</th>
                  <th>Detail fields</th>
                  <th>Listings</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id}>
                    <td className="strong">{c.name}</td>
                    <td>
                      <div className="row wrap gap-4">
                        {c.docs.length === 0 ? <span className="muted small">None</span> : c.docs.map((d) => <span key={d} className="chip" style={{ fontSize: 12 }}>{d}</span>)}
                      </div>
                    </td>
                    <td className="small">{c.specs.join(', ')}</td>
                    <td>{state.listings.filter((l) => l.category === c.name).length}</td>
                    <td>{c.active ? <Badge tone="green">Active</Badge> : <Badge tone="grey">Switched off</Badge>}</td>
                    <td>
                      <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-sm btn-ghost" onClick={() => setEdit(c)}>
                          Change
                        </button>
                        <button className="btn btn-sm btn-secondary" onClick={() => setToggle(c)}>
                          {c.active ? 'Switch off' : 'Switch on'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="banner info small">The document list per equipment type is a sample. Nick to confirm the final list for each category.</div>

      {edit && <CategoryModal cat={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
      {toggle && (
        <ConfirmDialog
          title={toggle.active ? `Switch off ${toggle.name}?` : `Switch on ${toggle.name}?`}
          text={
            toggle.active
              ? `Suppliers can no longer list new machines in this category. ${state.listings.filter((l) => l.category === toggle.name).length} existing listings stay live and keep their bookings.`
              : 'Suppliers can list machines in this category again.'
          }
          confirmLabel={toggle.active ? 'Switch off' : 'Switch on'}
          danger={toggle.active}
          onConfirm={() =>
            update(
              (s) => {
                const x = s.categories.find((c) => c.id === toggle.id)!;
                x.active = !x.active;
              },
              { history: `${toggle.active ? 'Switched off' : 'Switched on'} category ${toggle.name}`, area: 'Catalog', toast: `${toggle.name} ${toggle.active ? 'switched off' : 'switched on'}`, tone: toggle.active ? 'warning' : 'success' },
            )
          }
          onClose={() => setToggle(null)}
        />
      )}
    </>
  );
}
