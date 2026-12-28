import { defineConfig } from "astro/config";

// GitHub Pages sirve el sitio bajo el nombre del repo.
export default defineConfig({
	site: "https://obsidian-pkm-vault.github.io",
	base: "/recetas-cocina",
	trailingSlash: "always",
	// Las notas y las fotos viven fuera de web/.
	vite: { server: { fs: { allow: [".."] } } },
});
