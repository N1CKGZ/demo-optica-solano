import {
  FRAMES_BY_ID,
  LENS_BY_ID,
  formatMxn,
  type FrameItem,
  type LensOption,
} from '../data/catalog';
import { createAccessibleDrawer } from './focusTrap';
import type { MotionController } from '../motion/choreography';

export interface DossierController {
  openFrame: (frameId: string, triggerEl?: HTMLElement | null) => void;
}

export function initFrameDossier(options: {
  motion: MotionController;
  onReserveFrame: (frame: FrameItem, lens: LensOption) => void;
}): DossierController {
  const { motion, onReserveFrame } = options;

  const drawerEl = document.getElementById('frame-dossier');
  const backdropEl = document.getElementById('dossier-backdrop');
  const closeBtn = document.getElementById('dossier-close-btn');
  const reserveBtn = document.getElementById('dossier-reserve-btn');

  if (!drawerEl || !backdropEl || !closeBtn) {
    return { openFrame: () => {} };
  }

  // Targeted DOM nodes for surgical updates (zero innerHTML nuking)
  const titleEl = document.getElementById('dossier-title');
  const batchEl = document.getElementById('dossier-batch');
  const photoEl = document.getElementById('dossier-photo') as HTMLImageElement | null;
  const storyEl = document.getElementById('dossier-story');
  const materialEl = document.getElementById('dossier-material');
  const originEl = document.getElementById('dossier-origin');
  const colorEl = document.getElementById('dossier-color');
  const fitEl = document.getElementById('dossier-fit');
  const caliperTextEl = document.getElementById('dossier-caliper-label');

  // SVG Caliper Schematic dynamic <text> nodes
  const svgLensWidth = document.getElementById('caliper-svg-a');
  const svgBridge = document.getElementById('caliper-svg-dbl');
  const svgTemple = document.getElementById('caliper-svg-temple');
  const svgTotal = document.getElementById('caliper-svg-total');

  // Lens configurator nodes
  const lensButtons = Array.from(
    drawerEl.querySelectorAll<HTMLButtonElement>('[data-lens-option]')
  );
  const lensDisc = document.getElementById('lens-optical-disc');
  const lensPreviewName = document.getElementById('lens-preview-name');
  const lensPreviewIndex = document.getElementById('lens-preview-index');
  const lensPreviewSummary = document.getElementById('lens-preview-summary');
  const totalBreakdownEl = document.getElementById('dossier-price-breakdown');
  const totalPriceEl = document.getElementById('dossier-total-price');

  let currentFrame: FrameItem | null = null;
  let currentLens: LensOption = LENS_BY_ID['organico-160'];

  const drawer = createAccessibleDrawer({
    drawerEl,
    backdropEl,
    closeButtons: [closeBtn],
    onOpen: () => motion.pauseScroll(),
    onClose: () => motion.resumeScroll(),
  });

  const renderLensSelection = () => {
    if (!currentFrame) return;

    lensButtons.forEach((btn) => {
      const selected = btn.dataset.lensOption === currentLens.id;
      btn.setAttribute('aria-checked', String(selected));
    });

    if (lensDisc) {
      lensDisc.style.background = currentLens.tintCss;
      lensDisc.style.borderColor = currentLens.tintBorderCss;
    }

    if (lensPreviewName) {
      lensPreviewName.textContent = `${currentLens.name} · ${currentLens.transmittance}`;
    }
    if (lensPreviewIndex) {
      lensPreviewIndex.textContent = currentLens.indexLabel;
    }
    if (lensPreviewSummary) {
      lensPreviewSummary.textContent = currentLens.summary;
    }

    const total = currentFrame.priceMxn + currentLens.priceMxn;
    if (totalBreakdownEl) {
      totalBreakdownEl.textContent = `Armazón ${formatMxn(currentFrame.priceMxn)} + ${currentLens.name} ${formatMxn(currentLens.priceMxn)}`;
    }
    if (totalPriceEl) {
      totalPriceEl.textContent = formatMxn(total);
    }
  };

  const patchFrameDetails = (frame: FrameItem) => {
    currentFrame = frame;
    currentLens = LENS_BY_ID[frame.defaultLensId] ?? LENS_BY_ID['organico-160'];

    if (titleEl) titleEl.textContent = frame.name;
    if (batchEl) batchEl.textContent = frame.batch;
    if (photoEl) {
      photoEl.src = frame.image;
      photoEl.alt = frame.imageAlt;
    }
    if (storyEl) storyEl.textContent = frame.story;
    if (materialEl) materialEl.textContent = frame.material;
    if (originEl) originEl.textContent = frame.origin;
    if (colorEl) colorEl.textContent = frame.colorName;
    if (fitEl) fitEl.textContent = frame.fit;
    if (caliperTextEl) caliperTextEl.textContent = frame.caliperLabel;

    if (svgLensWidth) svgLensWidth.textContent = `A ${frame.caliper.lensWidth} mm`;
    if (svgBridge) svgBridge.textContent = `DBL ${frame.caliper.bridge} mm`;
    if (svgTemple) svgTemple.textContent = `Varilla ${frame.caliper.temple} mm`;
    if (svgTotal) svgTotal.textContent = `Frente total ${frame.caliper.totalWidth} mm`;

    renderLensSelection();
  };

  lensButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.lensOption;
      if (id && LENS_BY_ID[id]) {
        currentLens = LENS_BY_ID[id];
        renderLensSelection();
      }
    });
  });

  reserveBtn?.addEventListener('click', () => {
    if (!currentFrame) return;
    const chosenFrame = currentFrame;
    const chosenLens = currentLens;
    drawer.close();
    onReserveFrame(chosenFrame, chosenLens);
  });

  return {
    openFrame(frameId: string, triggerEl?: HTMLElement | null) {
      const frame = FRAMES_BY_ID[frameId];
      if (!frame) return;
      patchFrameDetails(frame);
      drawer.open(triggerEl);
    },
  };
}
