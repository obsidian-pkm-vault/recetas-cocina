import { normalize } from "../lib/recipes.js";
import "./settings";
import "./steps";

interface Entry {
	href: string;
	text: string;
}

const sidebar = document.getElementById("sidebar") as HTMLElement;
const menu = document.getElementById("menu") as HTMLButtonElement;
const input = document.getElementById("search") as HTMLInputElement;
const count = document.getElementById("count") as HTMLElement;
const groups = [...sidebar.querySelectorAll("details")].map((group) => ({
	group,
	open: group.open,
}));
let index: Promise<Entry[]> | undefined;

function toggleMenu(open = !sidebar.classList.contains("open")) {
	sidebar.classList.toggle("open", open);
	menu.setAttribute("aria-expanded", String(open));
}

/** Filtra el propio listado: se ven las secciones que tengan alguna receta que coincida. */
async function search() {
	const words = normalize(input.value).split(" ").filter(Boolean);
	index ??= fetch(document.body.dataset.index ?? "").then((r) => r.json());
	// Todas las palabras deben aparecer: "pollo arroz" busca ambos ingredientes.
	const found = new Set(
		(await index)
			.filter((e) => words.every((w: string) => e.text.includes(w)))
			.map((e) => e.href),
	);
	let total = 0;
	for (const { group, open } of groups) {
		let visible = 0;
		for (const item of group.querySelectorAll("li")) {
			item.hidden = !found.has(
				item.querySelector("a")?.getAttribute("href") ?? "",
			);
			if (!item.hidden) visible++;
		}
		group.hidden = visible === 0;
		group.open = words.length ? visible > 0 : open;
		total += visible;
	}
	count.textContent = words.length
		? `${total} ${total === 1 ? "receta" : "recetas"}`
		: "";
}

menu.addEventListener("click", () => toggleMenu());
input.addEventListener("input", search);
document.addEventListener("keydown", (event) => {
	const typing =
		event.target instanceof HTMLInputElement && event.target.type === "search";
	if (event.key === "/" && !typing) {
		event.preventDefault();
		toggleMenu(true);
		input.focus();
	} else if (event.key === "Escape") {
		if (input.value) {
			input.value = "";
			search();
		} else toggleMenu(false);
		document
			.querySelector<HTMLDetailsElement>(".settings")
			?.removeAttribute("open");
	}
});
