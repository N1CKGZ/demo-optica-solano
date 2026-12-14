const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface DialogHandle {
  open: (triggerEl?: HTMLElement | null) => void;
  close: () => void;
  isOpen: () => boolean;
}

export function createAccessibleDrawer(options: {
  drawerEl: HTMLElement;
  backdropEl: HTMLElement;
  closeButtons: HTMLElement[];
  onOpen?: () => void;
  onClose?: () => void;
}): DialogHandle {
  const { drawerEl, backdropEl, closeButtons, onOpen, onClose } = options;
  let openState = false;
  let opener: HTMLElement | null = null;
  let hideTimer: number | null = null;

  const getFocusables = (): HTMLElement[] =>
    Array.from(drawerEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hasAttribute('hidden') && el.offsetParent !== null
    );

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!openState) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === 'Tab') {
      const focusables = getFocusables();
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const lockBodyScroll = () => {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
  };

  const unlockBodyScroll = () => {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  };

  const open = (triggerEl?: HTMLElement | null) => {
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }

    opener = triggerEl ?? (document.activeElement as HTMLElement | null);
    openState = true;

    backdropEl.hidden = false;
    drawerEl.hidden = false;

    // Force reflow so transition from closed -> open animates smoothly
    void drawerEl.offsetWidth;
    backdropEl.classList.add('is-open');
    drawerEl.classList.add('is-open');

    lockBodyScroll();
    document.addEventListener('keydown', handleKeyDown);
    onOpen?.();

    const focusables = getFocusables();
    const target = focusables[0] ?? drawerEl;
    window.requestAnimationFrame(() => target.focus());
  };

  const close = () => {
    if (!openState) return;
    openState = false;

    backdropEl.classList.remove('is-open');
    drawerEl.classList.remove('is-open');
    document.removeEventListener('keydown', handleKeyDown);
    unlockBodyScroll();
    onClose?.();

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reduceMotion ? 0 : 380;

    hideTimer = window.setTimeout(() => {
      if (!openState) {
        backdropEl.hidden = true;
        drawerEl.hidden = true;
      }
      hideTimer = null;
    }, delay);

    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  };

  closeButtons.forEach((btn) => btn.addEventListener('click', close));
  backdropEl.addEventListener('click', close);

  return {
    open,
    close,
    isOpen: () => openState,
  };
}
