import { getProfile, getPublicProfileUrl } from '@/lib/data';
import { PLATFORMS } from '@/lib/util';
import { mediaPath } from '@/lib/uploads';
import { ApiForm, CopyButton } from '@/components/Form';
import { ProfileHighlightsFields } from '@/components/ProfileHighlightsFields';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';

export default async function ProfilePage() {
  const [p, publicProfileUrl, user] = await Promise.all([getProfile(), getPublicProfileUrl(), requireUser()]);
  const rows = (n: number, have: number) => Array.from({ length: Math.max(n, have + 2) }).slice(0, 8);
  return (<>
    <div className="head"><div><h1>My profile</h1><p>Brands see this when they open your profile link.</p></div><span className="sp" /><div className="acts">
      {publicProfileUrl ? <><CopyButton text={publicProfileUrl} /><a className="btn" href={publicProfileUrl} target="_blank" rel="noreferrer">Preview</a></> : user.role === 'OWNER' ? <Link className="btn p" href="/dashboard/account">Set public username</Link> : <span className="small muted">Ask the workspace owner to set a public URL.</span>}
    </div></div>
    <ApiForm url="/api/profile" method="PUT" reset={false} className="stackg">
      <section className="box"><h2>About you</h2>
        <div className="profile-photo-row">
          <div className="av big">{p.photo ? <img src={mediaPath(p.photo)} alt="" /> : p.name.slice(0, 2).toUpperCase()}</div>
          <div className="profile-photo-controls">
            <label className="f">Photo<input type="file" name="photo" accept="image/*" /></label>
            {p.photo && <label className="chk small"><input type="checkbox" name="remove_photo" /> Remove photo</label>}
          </div>
        </div>
        <div className="g2">
          <label className="f">Name<input name="name" required defaultValue={p.name} /></label>
          <label className="f">Handle<input name="handle" defaultValue={p.handle} placeholder="@yourname" /></label>
          <label className="f">What you make<input name="category" defaultValue={p.category} placeholder="e.g. Tech, food, travel" /></label>
          <label className="f">City<input name="city" defaultValue={p.city} /></label>
          <label className="f">WhatsApp number<input name="whatsapp" type="tel" defaultValue={p.whatsapp} placeholder="91XXXXXXXXXX" /></label>
          <label className="f">Email<input name="email" type="email" defaultValue={p.email} /></label>
          <label className="f full">Short bio<textarea name="bio" defaultValue={p.bio} placeholder="One or two lines about your content" /></label>
          <label className="f">Page colour<input type="color" name="accent" defaultValue={p.accent || '#111111'} /></label>
        </div></section>
      <section className="box"><h2>Social media &amp; followers</h2><p className="small muted" style={{ marginBottom: 12 }}>Leave a row empty to skip it.</p>
        <div className="social-rows">
          {rows(3, p.socials.length).map((_, i) => { const s = p.socials[i]; return (
            <div className="social-row" key={i}>
              <label className="f">Platform<select name={`s_platform_${i}`} defaultValue={s?.platform || 'Instagram'}>{PLATFORMS.map(x => <option key={x}>{x}</option>)}</select></label>
              <label className="f social-row-link">Link<input name={`s_url_${i}`} defaultValue={s?.url} placeholder="https://" /></label>
              <label className="f">Followers<input name={`s_followers_${i}`} inputMode="numeric" defaultValue={s?.followers || ''} /></label>
            </div>); })}
        </div></section>
      <section className="box"><h2>Viral videos &amp; top posts</h2><p className="small muted" style={{ marginBottom: 12 }}>Your best videos with high likes, comments and shares.</p>
        <ProfileHighlightsFields initial={p.highlights.slice(0, 8)} platforms={PLATFORMS} />
      </section>
      <div className="sticky-save-bar"><button className="btn p">Save profile</button></div>
    </ApiForm>
  </>);
}
