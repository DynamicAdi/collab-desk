import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getBusiness } from '@/lib/data';
import { env } from '@/lib/env';
import { ago, GST_STATES } from '@/lib/util';
import { ApiForm, ApiButton, AutoSelect } from '@/components/Form';

// OWNER only — proxy.ts redirects managers away, requireUser('OWNER') double-checks
export default async function Settings() {
  const me = await requireUser('OWNER');
  const [b, users, mails] = await Promise.all([getBusiness(), prisma.user.findMany({ orderBy: { createdAt: 'asc' } }), prisma.emailLog.findMany({ orderBy: { createdAt: 'desc' }, take: 15 })]);
  return (<>
    <div className="head"><div><h1>Business &amp; team</h1><p>Invoice details, who can log in, and email.</p></div></div>
    <section className="box" style={{ marginBottom: 16 }}><h2>Business details (on every invoice)</h2>
      <ApiForm url="/api/settings/business" method="PUT" className="g2" reset={false}>
        <label className="f full">Legal / business name<input name="legalName" defaultValue={b.legalName} required placeholder="e.g. Aarav Menon Studios" /></label>
        <label className="f">GSTIN <span className="opt">(leave empty if not registered)</span><input name="gstin" defaultValue={b.gstin} /></label>
        <label className="f">PAN<input name="pan" defaultValue={b.pan} /></label>
        <label className="f">State <span className="opt">(from GSTIN if filled)</span><select name="stateCode" defaultValue={b.stateCode}>{Object.entries(GST_STATES).map(([c, s]) => <option key={c} value={c}>{s}</option>)}</select></label>
        <label className="f">Email<input name="email" type="email" defaultValue={b.email} /></label>
        <label className="f">Phone<input name="phone" defaultValue={b.phone} /></label>
        <label className="f full">Address<textarea name="address" defaultValue={b.address} required style={{ minHeight: 64 }} /></label>
        <label className="f">Bank name<input name="bankName" defaultValue={b.bankName} /></label>
        <label className="f">Account number<input name="bankAccount" defaultValue={b.bankAccount} /></label>
        <label className="f">IFSC<input name="ifsc" defaultValue={b.ifsc} /></label>
        <label className="f">UPI ID<input name="upi" defaultValue={b.upi} placeholder="name@bank" /></label>
        <label className="f">Invoice prefix<input name="invoicePrefix" defaultValue={b.invoicePrefix} maxLength={6} /><span className="small">Numbers look like {b.invoicePrefix || 'INV'}/26-27/0001 (resets each financial year)</span></label>
        <label className="f">Default GST %<select name="taxRate" defaultValue={String(b.taxRate)}>{[0, 5, 12, 18, 28].map(x => <option key={x} value={x}>{x}%</option>)}</select></label>
        <label className="f">SAC code<input name="sac" defaultValue={b.sac} /><span className="small">998361 = advertising services. Check with your CA.</span></label>
        <label className="f">Payment terms (days)<input name="paymentTermsDays" inputMode="numeric" defaultValue={b.paymentTermsDays} /></label>
        <label className="f full">Terms printed on invoices<textarea name="terms" defaultValue={b.terms} style={{ minHeight: 60 }} /></label>
        <div className="full"><button className="btn p">Save business details</button></div>
      </ApiForm></section>
    <div className="cols">
      <section className="box"><h2>Team</h2><p className="small muted" style={{ marginTop: -6, marginBottom: 8 }}>Managers can handle collabs, payments, invoices and Instagram content — not settings, team or the Instagram connection.</p>
        {users.map(u => (
          <div className="row" key={u.id}><div className="t"><b>{u.name}</b>{u.id === me.id && <span className="muted"> (you)</span>}{!u.active && <> <span className="tag t-off">Inactive</span></>}<small>{u.email}{u.lastLoginAt ? ` · last login ${ago(u.lastLoginAt)}` : ' · never logged in'}</small></div>
            <div className="acts row-actions">
              <AutoSelect url={`/api/team/${u.id}`} name="role" value={u.role} label="Role" options={[['OWNER', 'Owner'], ['MANAGER', 'Manager']]} />
              {u.id !== me.id && <>
                <ApiButton url={`/api/team/${u.id}`} method="PATCH" body={{ active: u.active ? 'off' : 'on' }}>{u.active ? 'Deactivate' : 'Activate'}</ApiButton>
                <ApiButton url={`/api/team/${u.id}`} method="PATCH" body={{ action: 'reset' }} confirm={`Email ${u.name} a new password?`}>Reset password</ApiButton>
                <ApiButton url={`/api/team/${u.id}`} method="DELETE" confirm={`Remove ${u.name}?`} className="btn s d">✕</ApiButton></>}
            </div>
          </div>))}
        <details className="add" style={{ marginTop: 12, marginBottom: 0 }}><summary>Add team member</summary>
          <ApiForm url="/api/team" className="g2">
            <label className="f">Name<input name="name" required /></label>
            <label className="f">Email<input name="email" type="email" required /></label>
            <label className="f">Role<select name="role"><option value="MANAGER">Manager</option><option value="OWNER">Owner</option></select></label>
            <div className="full"><button className="btn p">Add &amp; email login</button></div></ApiForm></details>
      </section>
      <section className="soft"><h2>Email</h2>
        <p className="small">{env.smtp.host ? <>Sending through <code>{env.smtp.host}</code> as <code>{env.smtp.from}</code></> : <>No <code>SMTP_HOST</code> in .env — emails are printed in the server log instead of sent.</>}</p>
        <div style={{ margin: '12px 0' }}><ApiButton url="/api/settings/test-mail">Send me a test email</ApiButton></div>
        <h3 style={{ margin: '16px 0 6px' }}>Recent emails</h3>
        {mails.length ? mails.map(m => <div key={m.id} className="small" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}><span className={`tag t-${m.status === 'sent' ? 'confirmed' : 'failed'}`}>{m.status}</span> {m.subject}<div className="muted">{m.to} · {m.template} · {ago(m.createdAt)}</div>{m.error && <div style={{ color: 'var(--bad)' }}>{m.error}</div>}</div>)
          : <p className="small muted">None yet.</p>}
      </section>
    </div>
  </>);
}
