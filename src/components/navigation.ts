import { createAccessibleDrawer } from './focusTrap';
import type { MotionController } from '../motion/choreography';

export function initNavigationAndFaq(motion: MotionController) {
  // 1. Mobile Navigation Drawer
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const drawerEl = document.getElementById('mobile-nav-drawer');
  const backdropEl = document.getElementById('mobile-nav-backdrop');
  const closeBtn = document.getElementById('mobile-nav-close');

  if (toggleBtn && drawerEl && backdropEl && closeBtn) {
    const mobileDrawer = createAccessibleDrawer({
      drawerEl,
      backdropEl,
      closeButtons: [closeBtn],
      onOpen: () => {
        toggleBtn.setAttribute('aria-expanded', 'true');
        motion.pauseScroll();
      },
      onClose: () => {
        toggleBtn.setAttribute('aria-expanded', 'false');
        motion.resumeScroll();
      },
    });

    toggleBtn.addEventListener('click', () => {
      if (mobileDrawer.isOpen()) {
        mobileDrawer.close();
      } else {
        mobileDrawer.open(toggleBtn);
      }
    });

    drawerEl.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href')?.slice(1);
        const targetEl = targetId ? document.getElementById(targetId) : null;
        if (targetEl) {
          event.preventDefault();
          mobileDrawer.close();
          window.setTimeout(() => motion.scrollToElement(targetEl), 80);
        } else {
          mobileDrawer.close();
        }
      });
    });
  }

  // 2. Smooth anchor scrolling for desktop links
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    if (link.closest('#mobile-nav-drawer')) return;
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      motion.scrollToElement(target);
      window.history.replaceState({}, '', href);
    });
  });

  // 3. FAQ Accessible Accordion
  const faqTriggers = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-faq-trigger]')
  );

  faqTriggers.forEach((trigger) => {
    const panelId = trigger.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Close sibling panels for clean reading cadence
      faqTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherId = other.getAttribute('aria-controls');
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          otherPanel?.classList.remove('is-open');
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.classList.toggle('is-open', !isExpanded);
    });
  });
}
