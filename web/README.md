# Web del recetario

Web estática (Astro) generada desde las notas de `../comidas` y `../bebidas` y las fotos de `../img`.
Las notas se siguen editando en Obsidian; la web solo las lee.

```sh
pnpm install
pnpm dev      # http://localhost:4321/recetas-cocina/
pnpm test
pnpm check    # tipos, lint y formato
pnpm build    # genera dist/
```

La web publicada hoy sigue siendo la exportación de Obsidian en `../docs`.
