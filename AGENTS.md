# Óptica Solano — Workspace Engineering & Craft Rules

Before creating or editing any HTML, CSS, TypeScript, copy, or visual asset in this repository:
1. Read `DESIGN.md` in full—it is the binding art-direction contract (palette, self-hosted variable fonts, 12-col Swiss grid, photography direction, motion curves, accessibility).
2. Read and follow `.agents/skills/anti-ai-human-craft/SKILL.md` (and its `references/repo-audit-bans.md` and `references/motion-and-visual-craft.md`), alongside the installed `.agents/skills/impeccable/SKILL.md`, `.agents/skills/frontend-design/SKILL.md`, and `.agents/skills/web-design-guidelines/SKILL.md`.
3. Never use banned fonts (`Fraunces`, `Plus Jakarta Sans`, `Inter`, `Roboto`, `Playfair Display`, `Space Grotesk`), banned palettes (terracotta, obsidian+gold, purple gradients), Tailwind Play CDN, or AI-slop Spanish clichés.
4. Before finishing any build milestone, verify:
   - `npm run build` passes cleanly
   - `npm run detect` (`impeccable detect src/ index.html`) passes with zero primary findings
   - `python3 scripts/audit.py --url http://127.0.0.1:4173 --out-dir audit-output --strict` passes and screenshots are visually reviewed.
