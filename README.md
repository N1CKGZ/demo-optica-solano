# Óptica Solano — Anteojería de Taller y Optometría Clínica

Sitio web editorial e interactivo para **Óptica Solano**, casa independiente de anteojería en acetato Mazzucchelli y titanio beta de Sabae, taller de ajuste térmico y gabinete de optometría clínica en Colima 184, Roma Norte, Ciudad de México.

## Demo en vivo

- **GitHub Pages:** https://n1ckgz.github.io/demo-optica-solano/
- **Repositorio:** https://github.com/N1CKGZ/demo-optica-solano

## Qué incluye

- **Colección interactiva (`Colección` / `Índice técnico`)**: filtrado por material y uso (`Todos`, `Acetato`, `Titanio`, `Sol`) con transiciones suaves (`View Transitions API` / GSAP `Flip`), vista de galería e índice técnico con medidas ópticas reales (`calibre □ puente — varilla`) y vista previa flotante en escritorio.
- **Dossier óptico**: panel lateral con foco atrapado (`focus trap`) y soporte de teclado para inspeccionar geometría de cada armazón, seleccionar índice de micas (`1.56`, `1.60`, `1.67`), elegir tratamiento o tinte mineral y calcular el estimado en tiempo real.
- **Taller y gabinete clínico**: capítulo editorial sobre ajuste térmico, calibración de bisagras de cinco barriles y protocolo clínico de optometría de 45 minutos.
- **Agenda clínica validada**: selector de servicio, fecha y horario con validación de disponibilidad y horarios de cierre, confirmación inmediata, enlace prellenado a WhatsApp y descarga de evento en formato `.ics`.
- **Accesibilidad y movimiento responsable**: tipografía variable autoalojada, contraste AA/AAA, enlace para saltar al contenido, `aria-live="polite"` y degradación limpia cuando `prefers-reduced-motion: reduce` está activo.

## Stack técnico

- **Empaquetador:** Vite 8 (`base: './'` para despliegue en subrutas)
- **Lenguaje:** TypeScript 5.8 (estricto, sin framework pesado)
- **Animación y scroll:** GSAP 3.15 (`ScrollTrigger`, `SplitText`, `Flip`) + Lenis
- **Tipografía autoalojada (Fontsource):**
  - `Newsreader Variable` (`@fontsource-variable/newsreader`) — display editorial
  - `Hanken Grotesk Variable` (`@fontsource-variable/hanken-grotesk`) — interfaz y lectura
  - `IBM Plex Mono` (`@fontsource/ibm-plex-mono`) — medidas ópticas y especificaciones tabulares
- **Iconografía:** Lucide
- **Verificación de calidad:** `impeccable` (`npm run detect`) y auditoría automatizada con Playwright (`scripts/audit.py`)

## Ejecución local

Requisitos: Node.js 20+ y npm.

```bash
# 1. Instalar dependencias
npm install

# 2. Servidor de desarrollo (http://127.0.0.1:5173)
npm run dev

# 3. Compilación de producción (typecheck + bundle en dist/)
npm run build

# 4. Vista previa de la compilación (http://127.0.0.1:4173)
npm run preview
```

### Comandos de verificación

```bash
# Verificación de tipos TypeScript
npm run typecheck

# Análisis estático de craft y calidad de interfaz
npm run detect

# Auditoría Playwright contra la vista previa local
npm run audit
```

## Estructura del proyecto

```text
├── index.html             # Estructura semántica y contenido editorial (es-MX)
├── public/images/         # Fotografía optimizada en WebP y manifiesto de activos
├── src/
│   ├── main.ts            # Punto de entrada y montaje de módulos
│   ├── data/catalog.ts    # Catálogo de armazones, micas, taller y horarios
│   ├── components/        # Colección, dossier óptico, agenda, navegación y focusTrap
│   ├── motion/            # Coreografía GSAP + Lenis
│   └── styles/            # Tokens oklch, retícula suiza de 12 columnas, componentes y motion
├── scripts/audit.py       # Auditoría visual, de accesibilidad y enlaces con Playwright
├── DESIGN.md              # Contrato de dirección de arte, color y tipografía
└── vite.config.ts         # Configuración de compilación con rutas relativas
```
