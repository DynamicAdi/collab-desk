import { prisma } from '@/lib/prisma';
import { GST_STATES } from '@/lib/util';
import { ApiForm, ApiButton } from '@/components/Form';
import { AddBrandModal } from '@/components/AddBrandModal';
import type { Brand } from '@/generated/prisma/client';

function Fields({ b }: { b?: Brand }) {
  return (<>
    <label className="f full">Brand name<input name="name" required defaultValue={b?.name} /></label>
    <label className="f">Contact person<input name="contact" defaultValue={b?.contact} /></label>
    <label className="f">Phone<input name="phone" type="tel" defaultValue={b?.phone} /></label>
    <label className="f">Email<input name="email" type="email" defaultValue={b?.email} placeholder="Invoices & updates go here" /></label>
    <label className="f">GSTIN <span className="opt">(optional)</span><input name="gstin" defaultValue={b?.gstin} /></label>
    <label className="f">State <span className="opt">(if no GSTIN)</span><select name="state" defaultValue={b?.state}><option value="">—</option>{Object.entries(GST_STATES).map(([c, s]) => <option key={c} value={c}>{s}</option>)}</select></label>
    <label className="f full">Billing address<textarea name="address" defaultValue={b?.address} style={{ minHeight: 64 }} /></label>
    <label className="f full">Brand details<textarea name="details" defaultValue={b?.details} placeholder="What they sell, anything to remember" style={{ minHeight: 64 }} /></label>
  </>);
}

export default async function Brands() {
  const bs = await prisma.brand.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { collabs: true } } } });
  return (<>
    <div className="page-heading-row">
      <div className="head"><div><h1>Brands</h1><p>Manage your brand and client directory.</p></div></div>
      <AddBrandModal><Fields /></AddBrandModal>
    </div>
    {bs.length ? <div className="list">{bs.map(b => (
      <div key={b.id} className="row">
        <div className="av">{b.name.slice(0, 2).toUpperCase()}</div>
        <div className="t"><b>{b.name}</b>{b.source === 'BRAND' && <> <span className="tag t-new">added by brand</span></>}<small>{[b.contact, b.phone, b.email].filter(Boolean).join(' · ')}{b.gstin ? ` · GSTIN ${b.gstin}` : ''}</small></div>
        <span className="small muted nw">{b._count.collabs} collab{b._count.collabs === 1 ? '' : 's'}</span>
        <details className="add" style={{ margin: 0, flexBasis: '100%' }}><summary className="small">Edit</summary>
          <ApiForm url={`/api/brands/${b.id}`} method="PATCH" className="g2" reset={false}><Fields b={b} /><div className="full acts"><button className="btn p">Save</button><span className="sp" /><ApiButton url={`/api/brands/${b.id}`} method="DELETE" confirm={`Delete ${b.name} and all its collabs?`} className="btn s d">Delete brand</ApiButton></div></ApiForm>
        </details>
      </div>))}</div> : <div className="empty">No brands yet.</div>}
  </>);
}
