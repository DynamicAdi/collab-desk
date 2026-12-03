import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { env } from '@/lib/env';
import { getProfile, countVisit } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { compact, safeUrl, wa, accentStyle } from '@/lib/util';
import { mediaPath } from '@/lib/uploads';
import { normalizeUsername, usernameValidationError } from '@/lib/username';
import { RequestForm } from '@/components/RequestForm';

type Props = { params: Promise<{ username: string }> };

async function findCreator(username: string) {
  const normalized = normalizeUsername(username);
  if (usernameValidationError(normalized)) return null;
  return prisma.user.findUnique({
    where: { username: normalized },
    select: { id: true, role: true, active: true },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const creator = await findCreator(username);
  if (!creator || !creator.active || creator.role !== 'OWNER') {
    return { title: 'Creator profile not found', robots: { index: false, follow: false } };
  }
  const p = await getProfile();
  return {
    title: `${p.name} · Creator profile`,
    description: p.bio || `Work with ${p.name}`,
    robots: { index: true, follow: true },
  };
}

export default async function PublicProfile({ params }: Props) {
  const { username } = await params;
  const creator = await findCreator(username);
  if (!creator || !creator.active || creator.role !== 'OWNER') notFound();
  if (!(await getSession())) await countVisit();

  const [p, brands, completed] = await Promise.all([
    getProfile(),
    prisma.brand.findMany({ where: { collabs: { some: { status: { not: 'CANCELLED' } } } }, select: { name: true }, take: 12 }),
    prisma.collab.count({ where: { status: 'COMPLETED' } }),
  ]);
  const total = p.socials.reduce((sum, social) => sum + (+social.followers || 0), 0);

  return (
    <div className="pub" style={accentStyle(p.accent)}>
      <div className="hero">
        <div className="av big">{p.photo ? <img src={mediaPath(p.photo)} alt="" /> : p.name.slice(0, 2).toUpperCase()}</div>
        <h1>{p.name}</h1>
        <p className="muted" style={{ marginTop: 4 }}>{[p.handle, p.category, p.city].filter(Boolean).join(' · ')}</p>
        {p.bio && <p style={{ margin: '14px auto 0', maxWidth: 480 }}>{p.bio}</p>}
        <div style={{ marginTop: 22 }}><div className="big">{compact(total)}</div><div className="muted small">followers across platforms{completed ? ` · ${completed} collabs done` : ''}</div></div>
        <div className="acts" style={{ justifyContent: 'center', marginTop: 20 }}>
          {env.brandRequests && <RequestForm creator={p.name} />}
          {p.whatsapp && <a className={`btn ${env.brandRequests ? '' : 'p'}`} href={wa(p.whatsapp, `Hi ${p.name}, we'd like to collab with you.`)} target="_blank" rel="noopener">WhatsApp</a>}
          {p.email && <a className="btn" href={`mailto:${p.email}`}>Email</a>}
        </div>
        {(p.email || p.whatsapp) && <p className="small muted" style={{ marginTop: 10 }}>{[p.email, p.whatsapp && '+' + p.whatsapp].filter(Boolean).join(' · ')}</p>}
      </div>
      {p.socials.length > 0 && <div className="sec"><h2>Platforms</h2><div className="plats">{p.socials.map((social, index) => {
        const content = <><b style={{ flex: 1 }}>{social.platform}</b><span><b>{compact(social.followers)}</b> <span className="muted small">followers</span></span>{social.url && <span className="muted">↗</span>}</>;
        return social.url
          ? <a key={index} className="plat" href={safeUrl(social.url)} target="_blank" rel="noopener noreferrer">{content}</a>
          : <div key={index} className="plat">{content}</div>;
      })}</div></div>}
      {p.highlights.length > 0 && <div className="sec"><h2>Top videos</h2>{p.highlights.map((highlight, index) => {
        const content = <><div className="acts" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}><b className="min-w-0 flex-1">{highlight.title || 'Video'}</b><span className="muted small nw">{highlight.platform}{highlight.url ? ' ↗' : ''}</span></div>
          <div className="stats">{highlight.views > 0 && <span><b>{compact(highlight.views)}</b> views</span>}<span><b>{compact(highlight.likes)}</b> likes</span><span><b>{compact(highlight.comments)}</b> comments</span><span><b>{compact(highlight.shares)}</b> shares</span></div></>;
        return highlight.url
          ? <a key={index} className="vid" href={safeUrl(highlight.url)} target="_blank" rel="noopener noreferrer">{content}</a>
          : <div key={index} className="vid">{content}</div>;
      })}</div>}
      {brands.length > 0 && <div className="sec"><h2>Brands I’ve worked with</h2><div className="acts">{brands.map((brand, index) => <span key={`${brand.name}-${index}`} className="tag t-plain" style={{ fontSize: 13, padding: '6px 12px' }}>{brand.name}</span>)}</div></div>}
    </div>
  );
}
