# Iconos

[Tabler](https://tabler.io/icons) (MIT, © Paweł Kuna), obtenidos con la API de Iconify.
`pollo`, `cerdo`, `gambas` y `legumbres` son de [Lucide](https://lucide.dev) (ISC, mismo trazo).
`papas`, `pastas`, `cebolla`, `ajo`, `tomate`, `calabacin`, `calabaza` y `mantequilla` son propios.

Cada fichero lleva solo `viewBox` y trazos; color y grosor salen de `.icon` en `global.css`.
El nombre de cada sección es el de su fichero. Para añadir uno, minimízalo y quita el `xmlns`:

```sh
pnpm dlx svgo@4 --multipass -p 2 fichero.svg
```

Al minimizar, el `<svg>` debe llevar `stroke` y `stroke-linecap="round"` (luego se quitan):
sin ellos svgo borra los puntos.
