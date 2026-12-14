import { FRAMES_BY_ID, type FrameCategory } from '../data/catalog';
import { Flip, gsap, type MotionController } from '../motion/choreography';

type FilterValue = 'todas' | FrameCategory;
type ViewMode = 'galeria' | 'indice';

export function initCollection(options: {
  onOpenDossier: (frameId: string, triggerEl: HTMLElement) => void;
  motion: MotionController;
}) {
  const { onOpenDossier, motion } = options;

  const filterButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-filter]')
  );
  const viewButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-view-mode]')
  );
  const galleryGrid = document.getElementById('collection-gallery');
  const techIndex = document.getElementById('collection-index');
  const liveCount = document.getElementById('collection-live-status');

  const galleryCards = Array.from(
    document.querySelectorAll<HTMLElement>('[data-gallery-card]')
  );
  const indexRows = Array.from(document.querySelectorAll<HTMLElement>('[data-index-row]'));

  let activeFilter: FilterValue = 'todas';
  let activeView: ViewMode = 'galeria';

  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const syncUrlParams = () => {
    const url = new URL(window.location.href);
    if (activeFilter === 'todas') {
      url.searchParams.delete('filtro');
    } else {
      url.searchParams.set('filtro', activeFilter);
    }
    if (activeView === 'galeria') {
      url.searchParams.delete('vista');
    } else {
      url.searchParams.set('vista', activeView);
    }
    window.history.replaceState({}, '', url);
  };

  const applyFilter = (nextFilter: FilterValue, animate = true) => {
    activeFilter = nextFilter;

    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === nextFilter;
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    const visibleBefore =
      animate && activeView === 'galeria' && !prefersReduced()
        ? Flip.getState(galleryCards)
        : null;

    let matchCount = 0;

    galleryCards.forEach((card) => {
      const id = card.dataset.frameId ?? '';
      const frame = FRAMES_BY_ID[id];
      const matches =
        nextFilter === 'todas' || (frame ? frame.categories.includes(nextFilter) : false);
      card.classList.toggle('is-hidden', !matches);
      if (matches) {
        card.classList.toggle('is-staggered', matchCount % 2 === 1);
        matchCount += 1;
      } else {
        card.classList.remove('is-staggered');
      }
    });

    indexRows.forEach((row) => {
      const id = row.dataset.frameId ?? '';
      const frame = FRAMES_BY_ID[id];
      const matches =
        nextFilter === 'todas' || (frame ? frame.categories.includes(nextFilter) : false);
      row.classList.toggle('is-hidden', !matches);
    });

    if (visibleBefore) {
      Flip.from(visibleBefore, {
        duration: 0.48,
        ease: 'power3.out',
        absolute: false,
        nested: true,
        onComplete: () => motion.refresh(),
      });
    } else {
      motion.refresh();
    }

    if (liveCount) {
      const label =
        nextFilter === 'todas'
          ? `Mostrando las ${matchCount} monturas de la colección.`
          : `Mostrando ${matchCount} monturas en categoría ${nextFilter}.`;
      liveCount.textContent = label;
    }

    syncUrlParams();
  };

  const applyView = (nextView: ViewMode, animate = true) => {
    if (nextView === activeView && animate) return;
    activeView = nextView;

    const commit = () => {
      viewButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.viewMode === nextView));
      });
      if (galleryGrid) galleryGrid.hidden = nextView !== 'galeria';
      if (techIndex) techIndex.hidden = nextView !== 'indice';
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (animate && !prefersReduced() && typeof docWithVT.startViewTransition === 'function') {
      const vt = docWithVT.startViewTransition(commit);
      vt.finished.finally(() => motion.refresh());
    } else {
      commit();
      motion.refresh();
    }

    syncUrlParams();
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = (btn.dataset.filter ?? 'todas') as FilterValue;
      applyFilter(val, true);
    });
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = (btn.dataset.viewMode ?? 'galeria') as ViewMode;
      applyView(val, true);
    });
  });

  // Wire all dossier triggers by stable frame id
  document.querySelectorAll<HTMLButtonElement>('[data-open-dossier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const frameId = btn.dataset.openDossier;
      if (frameId && FRAMES_BY_ID[frameId]) {
        onOpenDossier(frameId, btn);
      }
    });
  });

  // Desktop cursor-tracked floating photo preview for Technical Index rows
  const previewPlate = document.getElementById('index-floating-preview');
  const previewImg = previewPlate?.querySelector<HTMLImageElement>('img');

  if (previewPlate && previewImg && window.matchMedia('(pointer: fine)').matches) {
    const moveX = gsap.quickTo(previewPlate, 'x', { duration: 0.28, ease: 'power3.out' });
    const moveY = gsap.quickTo(previewPlate, 'y', { duration: 0.28, ease: 'power3.out' });

    const showPreviewFor = (frameId: string, clientX: number, clientY: number) => {
      if (prefersReduced()) return;
      const frame = FRAMES_BY_ID[frameId];
      if (!frame) return;
      if (previewImg.getAttribute('src') !== frame.image) {
        previewImg.src = frame.image;
        previewImg.alt = frame.imageAlt;
      }
      const x = Math.min(window.innerWidth - 296, Math.max(20, clientX + 26));
      const y = Math.min(window.innerHeight - 230, Math.max(88, clientY - 110));
      moveX(x);
      moveY(y);
      previewPlate.classList.add('is-visible');
    };

    const hidePreview = () => {
      previewPlate.classList.remove('is-visible');
    };

    indexRows.forEach((row) => {
      const frameId = row.dataset.frameId ?? '';
      row.addEventListener('pointerenter', (e) => showPreviewFor(frameId, e.clientX, e.clientY));
      row.addEventListener('pointermove', (e) => showPreviewFor(frameId, e.clientX, e.clientY));
      row.addEventListener('pointerleave', hidePreview);
    });

    techIndex?.addEventListener('pointerleave', hidePreview);
  }

  // Restore deep-linked filter/view from URL if present
  const params = new URLSearchParams(window.location.search);
  const urlFilter = params.get('filtro');
  const urlView = params.get('vista');
  if (urlFilter === 'acetato' || urlFilter === 'titanio' || urlFilter === 'sol') {
    applyFilter(urlFilter, false);
  }
  if (urlView === 'indice') {
    applyView('indice', false);
  }
}
