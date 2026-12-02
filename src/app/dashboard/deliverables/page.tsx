import { prisma } from '@/lib/prisma';
import { today } from '@/lib/data';
import { isoDate } from '@/lib/util';
import { AddDeliverableModal } from '@/components/AddDeliverableModal';
import { DeliverablesBoard } from '@/components/DeliverablesBoard';

export default async function Deliverables() {
  const [all, cs, allCollabs] = await Promise.all([
    prisma.deliverable.findMany({ include: { collab: { include: { brand: true } }, notes: { orderBy: { createdAt: 'desc' } } }, orderBy: [{ dueDate: { sort: 'asc', nulls: 'last' } }, { createdAt: 'asc' }] }),
    prisma.collab.findMany({ where: { status: { not: 'CANCELLED' } }, include: { brand: true }, orderBy: { date: 'desc' } }),
    prisma.collab.findMany({ include: { brand: true }, orderBy: { date: 'desc' } }),
  ]);
  return (<>
    <div className="page-heading-row">
      <div className="head"><div><h1>Deliverables</h1><p>What you need to post, and when.</p></div></div>
      <AddDeliverableModal collabs={cs.map(c => ({ id: c.id, name: c.name, brandName: c.brand.name }))} />
    </div>
    <DeliverablesBoard
      today={today()}
      collabs={allCollabs.map(c => ({ id: c.id, name: c.name, brandName: c.brand.name }))}
      initial={all.map(d => ({
        id: d.id,
        title: d.title,
        collabId: d.collabId,
        collabName: d.collab.name,
        brandName: d.collab.brand.name,
        platform: d.platform,
        dueDate: d.dueDate ? isoDate(d.dueDate) : null,
        status: d.status,
        link: d.link,
        createdAt: d.createdAt.toISOString(),
        notes: d.notes.map(note => ({ id: note.id, type: note.type, text: note.text, followUpAt: note.followUpAt ? isoDate(note.followUpAt) : null, createdAt: note.createdAt.toISOString() })),
      }))}
    />
  </>);
}
