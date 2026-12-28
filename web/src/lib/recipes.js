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

const OWN_SITE = "obsidian-pkm-vault.github.io/recetas-cocina";
const isUrl = (value) =>
	typeof value === "string" && /^https?:\/\//.test(value);

export function parseRecipe(file, raw) {
	const { data, body } = frontmatter(raw.replace(/\r\n/g, "\n"));
	const parts = file.replace(/\.md$/, "").split("/");
	const name = parts.pop();

	const h1 = body.match(/^# (.+)$/m)?.[1];
	const image = body.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1] ?? data.image ?? "";
	// Las notas propias citan la web antigua, que ya no existe: no son una fuente.
	const source =
		[data.source, data.fuente, data.credit]
			.filter(isUrl)
			.find((u) => !u.includes(OWN_SITE)) ?? "";

	const ingredients = [];
	// Nivel del encabezado "Ingredientes" abierto; 0 si no hay ninguno.
	let level = 0;
	const lines = [];
	// Al importar, las unidades sueltas quedaron como "2count Pechuga".
	for (const line of body.replace(/(\d)count\b/g, "$1").split("\n")) {
		const heading = line.match(/^(#{2,4}) +(.*?):? *$/);
		if (heading) {
			const [, marks, text] = heading;
			const title = HEADINGS[text.toLowerCase()] ?? text;
			if (/^ingredient/i.test(title)) level = marks.length;
			else if (marks.length <= level) level = 0;
			lines.push(`${marks} ${title}`);
			continue;
		}
		// Título, foto y metadatos ya salen en la cabecera de la página.
		if (/^# |^!\[|^\*\*(Tags|Source|Active time):\*\*/.test(line)) continue;
		const item = level && line.match(/^\s*[-*+] +(.+)$/);
		if (item) ingredients.push(item[1]);
		lines.push(line);
	}

	const html = marked.parse(lines.join("\n"), { async: false });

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
		html,
	};
}

// Secciones del listado, en el orden en que se muestran.
export const SECTIONS = {
	arroces: { name: "Arroces", icon: "🍚" },
	carnes: { name: "Carnes", icon: "🥩" },
	ensaladas: { name: "Ensaladas", icon: "🥗" },
	"guiso-potaje": { name: "Guisos y potajes", icon: "🍲" },
	papas: { name: "Papas", icon: "🥔" },
	pastas: { name: "Pastas", icon: "🍝" },
	pescados: { name: "Pescados", icon: "🐟" },
	pizzas: { name: "Pizzas", icon: "🍕" },
	verduras: { name: "Verduras", icon: "🥦" },
	platos: { name: "Otros platos", icon: "🍽️" },
	panes: { name: "Panes", icon: "🍞" },
	salsas: { name: "Salsas", icon: "🥫" },
	postres: { name: "Postres", icon: "🍰" },
	bebidas: { name: "Bebidas", icon: "🥤" },
};

/** Carpeta de la nota → sección. Los postres van juntos aunque tengan subcarpetas. */
export function sectionOf(category) {
	const parts = category.split("/");
	const id = parts.includes("postres") ? "postres" : parts.at(-1);
	if (!(id in SECTIONS)) throw new Error(`Carpeta sin sección: ${category}`);
	return id;
}

export const normalize = (text) => slugify(text).replace(/-/g, " ");
