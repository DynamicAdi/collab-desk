import type { PayState } from '@/lib/data';
export function PayTag({ s }: { s: Pick<PayState, 'state' | 'days'> }) {
  if (s.state === 'completed') return <span className="tag t-completed">Paid in full</span>;
  if (s.state === 'cancelled') return <span className="tag t-cancelled">Cancelled</span>;
  if (s.state === 'advance') return <span className="tag t-advance">Advance received</span>;
  if (s.days < 0) return <span className="tag t-plain">Starts in {-s.days} days</span>;
  return <span className={`tag ${s.days > 30 ? 't-late' : 't-due'}`}>Pending · {s.days} day{s.days === 1 ? '' : 's'}</span>;
}

export function PaymentStatusTag({ status }: { status: 'CONFIRMED' | 'TO_CHECK' | 'FAILED' }) {
  if (status === 'CONFIRMED') return <span className="tag t-confirmed">Received</span>;
  if (status === 'TO_CHECK') return <span className="tag t-to_check">Pending</span>;
  return <span className="tag t-failed">Not received</span>;
}
