import { ArrowRight, Camera, Sparkles } from 'lucide-react';

export function InstagramComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <section className="coming-soon">
      <div className="coming-glass">
        <div className="coming-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="coming-mark"><Camera size={22} strokeWidth={1.6} /></div>
        <span className="coming-label"><Sparkles size={13} /> IN DEVELOPMENT</span>
        <h1>{title}</h1>
        <p className="coming-description">{description}</p>
        <div className="coming-divider" />
        <div className="coming-foot">
          <span><span className="coming-dot" /> Instagram tools are being refined</span>
          <span className="coming-next">Coming soon <ArrowRight size={14} /></span>
        </div>
      </div>
    </section>
  );
}
