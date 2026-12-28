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

## Uso

| Qué                                | Cómo                                                | Se guarda                                    |
| ---------------------------------- | --------------------------------------------------- | -------------------------------------------- |
| Buscar por nombre o ingrediente    | Campo sobre el listado, o tecla `/`. `Esc` lo vacía | No                                           |
| Marcar ingredientes y pasos hechos | Casilla junto a cada uno; «Desmarcar todo» al final | En la pestaña (`sessionStorage`), por receta |
| Tamaño de letra                    | Ajustes: normal, 115 %, 130 %, 150 %                | En el navegador (`localStorage`)             |
| Tema                               | Ajustes: sistema, claro, oscuro                     | En el navegador                              |
| Contraste                          | Ajustes: sistema, normal, alto                      | En el navegador                              |

Las reglas de accesibilidad son las de la sección «Web» de `STANDARDS.md` (AgenticHub).

## Listado

Las secciones salen de la carpeta de cada nota (`SECTIONS` en `src/lib/recipes.js`); una carpeta nueva
se añade ahí o la construcción falla. Las guías que no son recetas se excluyen en `src/lib/site.ts`.

La web publicada hoy sigue siendo la exportación de Obsidian en `../docs`.
