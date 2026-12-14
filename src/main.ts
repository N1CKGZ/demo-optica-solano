import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';

import { initMotion } from './motion/choreography';
import { initNavigationAndFaq } from './components/navigation';
import { initCollection } from './components/collection';
import { initFrameDossier } from './components/dossier';
import { initScheduler } from './components/scheduler';

function bootstrap() {
  const motion = initMotion();
  initNavigationAndFaq(motion);

  const scheduler = initScheduler();

  const dossier = initFrameDossier({
    motion,
    onReserveFrame: (frame, lens) => {
      scheduler.preselectFrame(frame, lens);
      const agendaSection = document.getElementById('agenda');
      if (agendaSection) {
        window.setTimeout(() => motion.scrollToElement(agendaSection), 120);
      }
    },
  });

  initCollection({
    motion,
    onOpenDossier: (frameId, triggerEl) => {
      dossier.openFrame(frameId, triggerEl);
    },
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
