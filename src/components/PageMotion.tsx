import { useEffect } from 'react';
import { animate } from 'animejs';

/**
 * Restrained anime.js entrance choreography for the landing page.
 * Strictly skipped when the user prefers reduced motion.
 */
export function PageMotion() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const heroItems = document.querySelectorAll('.da-hero-eyebrow, .da-hero-lead, .da-hero .da-row');
    if (heroItems.length > 0) {
      animate(heroItems, {
        translateY: [10, 0],
        opacity: [0.85, 1],
        duration: 460,
        delay: (_el, idx) => (idx ?? 0) * 65,
        ease: 'outCubic',
      });
    }

    const panes = document.querySelectorAll('.da-mockup-pane');
    if (panes.length > 0) {
      animate(panes, {
        translateY: [16, 0],
        opacity: [0.88, 1],
        duration: 560,
        delay: (_el, idx) => 120 + (idx ?? 0) * 90,
        ease: 'outCubic',
      });
    }

    const cards = document.querySelectorAll('.da-feature-card, .da-concept-card');
    if (cards.length > 0 && 'IntersectionObserver' in window) {
      const seen = new WeakSet<Element>();
      const observer = new IntersectionObserver(
        (entries) => {
          const targets: Element[] = [];
          for (const entry of entries) {
            if (entry.isIntersecting && !seen.has(entry.target)) {
              seen.add(entry.target);
              targets.push(entry.target);
              observer.unobserve(entry.target);
            }
          }
          if (targets.length > 0) {
            animate(targets, {
              translateY: [14, 0],
              opacity: [0.82, 1],
              duration: 480,
              delay: (_el, idx) => (idx ?? 0) * 70,
              ease: 'outCubic',
            });
          }
        },
        { threshold: 0.15 }
      );
      cards.forEach((c) => observer.observe(c));
      return () => observer.disconnect();
    }
  }, []);

  return null;
}
