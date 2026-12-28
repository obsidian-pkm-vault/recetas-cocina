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

| Qué                             | Cómo                                                                                                                                                      | Se guarda                                    |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Buscar por nombre o ingrediente | Campo sobre el listado, o tecla `/`. `Esc` lo vacía                                                                                                       | No                                           |
| Cocinar con lo que tengo        | Página `cocinar/`: se pulsan los ingredientes (catálogo en `src/lib/pantry.js`) y ordena las recetas por los ingredientes que aprovechan y los que faltan | En el navegador (`localStorage`)             |
| Marcar lo hecho                 | Ingredientes: casilla. Pasos: se tachan al pulsarlos (o Intro/espacio). «Desmarcar todo» al final                                                         | En la pestaña (`sessionStorage`), por receta |
| Tamaño de letra                 | Ajustes: normal, 115 %, 130 %, 150 %                                                                                                                      | En el navegador (`localStorage`)             |
| Tema                            | Ajustes: sistema, claro, oscuro                                                                                                                           | En el navegador                              |
| Contraste                       | Ajustes: sistema, normal, alto                                                                                                                            | En el navegador                              |

Las reglas de accesibilidad son las de la sección «Web» de `STANDARDS.md` (AgenticHub).

## Listado

Las secciones salen de la carpeta de cada nota (`SECTIONS` en `src/lib/recipes.js`); una carpeta nueva
se añade ahí o la construcción falla. Las guías que no son recetas se excluyen en `src/lib/site.ts`.

Cada subida a `main` publica la web en GitHub Pages (`.github/workflows/web.yml`). `../docs` guarda la
exportación antigua de Obsidian; para volver a ella, pon Pages en la rama `main`, carpeta `/docs`.
