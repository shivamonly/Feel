import React, { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { Search, ListMusic, Headphones, Heart } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface FeatureCard {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const DEFAULT_GLOW_COLOR = '255, 255, 255';

const createParticle = (x: number, y: number, color: string): HTMLDivElement => {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;width:3px;height:3px;border-radius:50%;background:rgba(${color},1);box-shadow:0 0 4px rgba(${color},0.5);pointer-events:none;left:${x}px;top:${y}px;`;
  return el;
};

function MagicBento({ cards }: { cards: FeatureCard[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const particleState = useRef<{ timeoutIds: ReturnType<typeof setTimeout>[]; particles: HTMLDivElement[]; isHovered: boolean }>({ timeoutIds: [], particles: [], isHovered: false });

  const spawnParticles = useCallback((container: HTMLElement) => {
    const state = particleState.current;
    if (!state.isHovered) return;
    const { width, height } = container.getBoundingClientRect();
    state.timeoutIds = Array.from({ length: 6 }, (_, i) => setTimeout(() => {
      if (!state.isHovered || !container.parentElement) return;
      const p = createParticle(Math.random() * width, Math.random() * height, DEFAULT_GLOW_COLOR);
      container.appendChild(p);
      state.particles.push(p);
      gsap.fromTo(p, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(1.7)' });
      gsap.to(p, { x: (Math.random() - 0.5) * 60, y: (Math.random() - 0.5) * 60, rotation: Math.random() * 360, duration: 2 + Math.random() * 2, ease: 'none', repeat: -1, yoyo: true });
    }, i * 120));
  }, []);

  const clearParticles = useCallback(() => {
    const state = particleState.current;
    state.timeoutIds.forEach(clearTimeout);
    state.timeoutIds = [];
    state.particles.forEach(p => { gsap.to(p, { scale: 0, opacity: 0, duration: 0.2, onComplete: () => p.remove() }); });
    state.particles = [];
  }, []);

  return (
    <>
      <style>{`
        .mb-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; width: 100%; }
        @media (min-width: 768px) { .mb-grid { grid-template-columns: repeat(4, 1fr); gap: 12px; } }
        .mb-card {
          position: relative; border-radius: 16px; padding: 20px; min-height: 140px;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          overflow: hidden; cursor: default;
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        .mb-card:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(255,255,255,0.08); }
        .mb-card::after {
          content: ''; position: absolute; inset: 0; padding: 2px;
          background: radial-gradient(300px circle at var(--gx,50%) var(--gy,50%),
            rgba(255,255,255,calc(var(--gi,0)*0.15)) 0%, transparent 60%);
          border-radius: inherit; pointer-events: none;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          opacity: calc(var(--gi,0) * 1);
          transition: opacity 0.2s;
        }
        .mb-particle-layer { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
        .mb-content { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 8px; height: 100%; }
        .mb-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
        .mb-title { font-size: 14px; font-weight: 600; color: #fff; line-height: 1.3; }
        .mb-desc { font-size: 12px; color: rgba(255,255,255,0.5); line-height: 1.5; }
      `}</style>
      <div className="mb-grid" ref={gridRef}>
        {cards.map((card, i) => (
          <div key={i}>
            <CardItem
              card={card}
              onEnter={spawnParticles}
              onLeave={clearParticles}
            />
          </div>
        ))}
      </div>
    </>
  );
}

function CardItem({
  card,
  onEnter,
  onLeave
}: {
  card: FeatureCard;
  onEnter: (el: HTMLElement) => void;
  onLeave: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ el: null as HTMLElement | null });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      el.style.setProperty('--gy', `${((e.clientY - rect.top) / rect.height) * 100}%`);
      el.style.setProperty('--gi', '1');
    };
    const onLeaveEv = () => { el.style.setProperty('--gi', '0'); };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeaveEv);
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeaveEv); };
  }, []);

  return (
    <div
      ref={cardRef}
      className="mb-card"
      onMouseEnter={() => {
        const layer = cardRef.current?.querySelector('.mb-particle-layer') as HTMLElement;
        if (layer) onEnter(layer);
      }}
      onMouseLeave={onLeave}
    >
      <div className="mb-particle-layer" />
      <div className="mb-content">
        <div className="mb-icon" style={{ background: `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))` }}>
          {card.icon}
        </div>
        <div>
          <div className="mb-title">{card.title}</div>
          <div className="mb-desc">{card.description}</div>
        </div>
      </div>
    </div>
  );
}

export default function FeaturesBento() {
  const { t } = useLanguage();
  const iconSize = 18;
  const iconClass = 'text-white/40';

  const cards: FeatureCard[] = [
    {
      icon: <Search size={iconSize} className={iconClass} />,
      title: t('feature.search_title'),
      description: t('feature.search_desc'),
    },
    {
      icon: <ListMusic size={iconSize} className={iconClass} />,
      title: t('feature.playlist_title'),
      description: t('feature.playlist_desc'),
    },
    {
      icon: <Headphones size={iconSize} className={iconClass} />,
      title: t('feature.player_title'),
      description: t('feature.player_desc'),
    },
    {
      icon: <Heart size={iconSize} className={iconClass} />,
      title: t('feature.library_title'),
      description: t('feature.library_desc'),
    },
  ];

  return <MagicBento cards={cards} />;
}
