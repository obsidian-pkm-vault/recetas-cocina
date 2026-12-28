# Cómo trabajar en web/

Sigue el estándar de AgenticHub (`STANDARDS.md`): lo más simple, pocas dependencias.

- Recetario personal: sin analítica ni SEO (`noindex`).
- La web no modifica las notas. Lo que haya que corregir de su formato va en `src/lib/recipes.js`, con su test.
- Biome no revisa `.astro`; de esos se encarga `astro check`.
- Antes de terminar: `pnpm test && pnpm check && pnpm build`.
- Las notas guardan texto y fotos tal como se recogieron, con su fuente: no quitarlos ni recortarlos (dueño, 28 dic).
