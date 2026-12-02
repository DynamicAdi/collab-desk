import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getProfile } from '@/lib/data';
import { env } from '@/lib/env';
import { ApiForm } from '@/components/Form';
import { PublicUsernameSettings } from '@/components/PublicUsernameSettings';

export default async function Account() {
  const u = await requireUser();
  const [me, profile] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: u.id } }),
    getProfile(),
  ]);
  return (<>
    <div className="head"><div><h1>My account</h1><p>{me.email} · {me.role === 'OWNER' ? 'Owner' : 'Manager'}</p></div></div>
    <div className="cols">
      <div className="stackg">
        {me.role === 'OWNER' && <PublicUsernameSettings
          currentUsername={me.username || ''}
          sameAsInstagramUsername={me.sameAsInstagramUsername}
          instagramUsername={profile.handle}
          publicBaseUrl={env.appUrl}
        />}
        <section className="box"><h2>Me</h2>
          <ApiForm url="/api/me" method="PATCH" className="stackg" reset={false}>
            <label className="f">Name<input name="name" defaultValue={me.name} /></label>
            <label className="chk"><input type="checkbox" name="notify" defaultChecked={me.notify} /> Email me about new requests, payment proofs, failed posts and overdue payments</label>
            <div><button className="btn p">Save</button></div></ApiForm></section>
      </div>
      <section className="box"><h2>Change password</h2>
        <ApiForm url="/api/auth/password" className="stackg">
          <label className="f">Current password<input type="password" name="current" required autoComplete="current-password" /></label>
          <label className="f">New password <span className="opt">(8+ characters)</span><input type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
          <div><button className="btn p">Change password</button></div></ApiForm></section>
    </div>
  </>);
}
