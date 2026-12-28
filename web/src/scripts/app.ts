import { normalize } from "../lib/recipes.js";

interface Entry {
	title: string;
	href: string;
	text: string;
}

function element<T extends HTMLElement>(id: string): T {
	const found = document.getElementById(id);
	if (!found) throw new Error(`Falta #${id}`);
	return found as T;
}

element("theme").addEventListener("click", () => {
	const root = document.documentElement;
	const dark = root.dataset.theme
		? root.dataset.theme === "dark"
		: matchMedia("(prefers-color-scheme: dark)").matches;
	root.dataset.theme = dark ? "light" : "dark";
	localStorage.setItem("theme", root.dataset.theme);
});

const menu = element("menu");
menu.addEventListener("click", () => {
	const open = element("sidebar").classList.toggle("open");
	menu.setAttribute("aria-expanded", String(open));
});

const input = element<HTMLInputElement>("search");
const results = element("results");
const count = element("count");
let index: Promise<Entry[]> | undefined;

input.addEventListener("input", async () => {
	index ??= fetch(document.body.dataset.index ?? "").then((r) => r.json());
	const words = normalize(input.value).split(" ").filter(Boolean);
	const entries = await index;
	// Todas las palabras deben aparecer: "pollo arroz" busca ambos ingredientes.
	const found = words.length
		? entries.filter((e) => words.every((w: string) => e.text.includes(w)))
		: [];
	results.replaceChildren(
		...found.map((entry) => {
			const item = document.createElement("li");
			const link = document.createElement("a");
			link.href = entry.href;
			link.textContent = entry.title;
			item.append(link);
			return item;
		}),
	);
	results.hidden = !words.length;
	element("tree").hidden = words.length > 0;
	count.textContent = words.length
		? `${found.length} ${found.length === 1 ? "receta" : "recetas"}`
		: "";
});
