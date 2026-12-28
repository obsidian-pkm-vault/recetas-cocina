// Convierte una nota Markdown en una receta. Sin dependencias de Astro, para poder probarlo con node.
import { marked } from "marked";
import { parse as parseYaml } from "yaml";

const HEADINGS = {
	ingredients: "Ingredientes",
	ingredientes: "Ingredientes",
	instructions: "Preparación",
	instrucciones: "Preparación",
	preparación: "Preparación",
	procedimiento: "Preparación",
	elaboración: "Preparación",
	notes: "Notas",
	notas: "Notas",
};

// Las notas son propias o importadas: el HTML incrustado no se copia a la web.
marked.use({ renderer: { html: () => "" } });

export function slugify(text) {
	return text
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}

function frontmatter(raw) {
	const match = raw.match(/^---\n([\s\S]*?)\n---\n?/);
	if (!match) return { data: {}, body: raw };
	let data = {};
	try {
		data = parseYaml(match[1]) ?? {};
	} catch {
		// Una cabecera mal escrita no debe romper la web: se usa solo el cuerpo.
	}
	// En YAML "etiquetas: #a, #b" es un comentario; se lee de la línea tal cual.
	const hashTags = match[1].match(/^etiquetas:(.*#.*)$/m)?.[1];
	if (hashTags) data.tags = hashTags.split(",");
	return { data, body: raw.slice(match[0].length) };
}

const isUrl = (value) =>
	typeof value === "string" && /^https?:\/\//.test(value);

export function parseRecipe(file, raw) {
	const { data, body } = frontmatter(raw.replace(/\r\n/g, "\n"));
	const parts = file.replace(/\.md$/, "").split("/");
	const name = parts.pop();

	const h1 = body.match(/^# (.+)$/m)?.[1];
	const image = body.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1] ?? data.image ?? "";
	const source = [data.source, data.fuente, data.credit].find(isUrl) ?? "";

	const ingredients = [];
	let inIngredients = false;
	const lines = [];
	// Al importar, las unidades sueltas quedaron como "2count Pechuga".
	for (const line of body.replace(/(\d)count\b/g, "$1").split("\n")) {
		const heading = line.match(/^## +(.*?):? *$/);
		if (heading) {
			const title = HEADINGS[heading[1].toLowerCase()] ?? heading[1];
			inIngredients = title === "Ingredientes";
			lines.push(`## ${title}`);
			continue;
		}
		// Título, foto y metadatos ya salen en la cabecera de la página.
		if (/^# |^!\[|^\*\*(Tags|Source|Active time):\*\*/.test(line)) continue;
		const item = inIngredients && line.match(/^\s*[-*] +(.+)$/);
		if (item) ingredients.push(item[1]);
		lines.push(line);
	}

	const sections = [];
	const html = marked
		.parse(lines.join("\n"), { async: false })
		.replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
			const id = slugify(text);
			sections.push({ id, text: text.replace(/<[^>]+>/g, "") });
			return `<h2 id="${id}">${text}</h2>`;
		});

	const tags = (Array.isArray(data.tags) ? data.tags : [])
		.map((tag) => String(tag).replace("#", "").trim())
		.filter(Boolean);

	return {
		slug: [...parts, name].map(slugify).join("/"),
		category: parts.map(slugify).join("/"),
		title: String(
			data.title || data.nombre || h1 || name.replace(/[-_]/g, " "),
		).trim(),
		image: String(image).trim(),
		time: String(data.total_time || data.tiempo || "").trim(),
		source,
		tags,
		ingredients,
		sections,
		html,
	};
}

export const categoryName = (slug) => {
	const last = slug.split("/").at(-1) ?? "";
	const names = {
		acompanamiento: "Acompañamiento",
		"guiso-potaje": "Guisos y potajes",
	};
	return (
		names[last] ??
		last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, " ")
	);
};

export const normalize = (text) => slugify(text).replace(/-/g, " ");
