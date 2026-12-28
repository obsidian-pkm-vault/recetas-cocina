// Lee las notas del repo al construir y resuelve sus fotos.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ImageMetadata } from "astro";
import { categoryName, parseRecipe } from "./recipes.js";

export type Recipe = ReturnType<typeof parseRecipe>;
export interface Folder {
	slug: string;
	name: string;
	folders: Folder[];
	recipes: Recipe[];
}

const vault = path.resolve(process.cwd(), "..");

function load(): Recipe[] {
	const recipes = ["comidas", "bebidas"].flatMap((root) =>
		readdirSync(path.join(vault, root), { recursive: true, encoding: "utf8" })
			.filter((file) => file.endsWith(".md"))
			.map((file) => {
				const relative = `${root}/${file.replaceAll("\\", "/")}`;
				return parseRecipe(
					relative,
					readFileSync(path.join(vault, relative), "utf8"),
				);
			}),
	);
	// Dos ficheros pueden dar la misma dirección (acentos, espacios): al segundo se le numera.
	const seen = new Map<string, number>();
	for (const recipe of recipes) {
		const times = (seen.get(recipe.slug) ?? 0) + 1;
		seen.set(recipe.slug, times);
		if (times > 1) recipe.slug += `-${times}`;
	}
	return recipes.sort((a, b) => a.title.localeCompare(b.title, "es"));
}

export const recipes = load();

function folder(slug: string): Folder {
	const depth = slug ? slug.split("/").length : 0;
	const inside = recipes.filter(
		(r) => !slug || r.category === slug || r.category.startsWith(`${slug}/`),
	);
	const children = new Set(
		inside
			.filter((r) => r.category !== slug)
			.map((r) =>
				r.category
					.split("/")
					.slice(0, depth + 1)
					.join("/"),
			),
	);
	return {
		slug,
		name: categoryName(slug),
		folders: [...children].sort().map(folder),
		recipes: inside.filter((r) => r.category === slug),
	};
}

export const tree = folder("");
export const folders: Folder[] = (function flatten(list: Folder[]): Folder[] {
	return list.flatMap((f) => [f, ...flatten(f.folders)]);
})(tree.folders);

export const url = (slug = "") =>
	`${import.meta.env.BASE_URL.replace(/\/$/, "")}/${slug ? `${slug}/` : ""}`;

const local = import.meta.glob<ImageMetadata>(
	"../../../img/**/*.{jpg,jpeg,png,webp,avif,gif}",
	{
		eager: true,
		import: "default",
	},
);
// Algunas notas apuntan a rutas antiguas: se busca por nombre de fichero.
const byName = new Map(
	Object.entries(local).map(([file, image]) => [path.basename(file), image]),
);

export function photo(recipe: Recipe): ImageMetadata | string | undefined {
	if (recipe.image.startsWith("http")) return recipe.image;
	return byName.get(path.basename(decodeURI(recipe.image)));
}
