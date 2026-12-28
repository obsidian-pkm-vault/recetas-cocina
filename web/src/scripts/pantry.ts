import { idOf, rank } from "../lib/pantry.js";
import { normalize } from "../lib/recipes.js";

interface Entry {
	title: string;
	href: string;
	ingredients: string[];
}

const KEY = "pantry";
const MAX = 40;
const form = document.getElementById("pantry-form") as HTMLFormElement;
const input = document.getElementById("ingredient") as HTMLInputElement;
const list = document.getElementById("pantry") as HTMLElement;
const count = document.getElementById("pantry-count") as HTMLElement;
const matches = document.getElementById("matches") as HTMLElement;

const picks = [
	...document.querySelectorAll<HTMLButtonElement>("[data-ingredient]"),
];

const pantry: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
const index: Promise<Entry[]> = fetch(document.body.dataset.index ?? "").then(
	(r) => r.json(),
);

async function render() {
	localStorage.setItem(KEY, JSON.stringify(pantry));
	const chosen = new Set(pantry.map(idOf));
	for (const pick of picks)
		pick.setAttribute(
			"aria-pressed",
			String(chosen.has(pick.dataset.ingredient ?? "")),
		);
	list.replaceChildren(
		...pantry.map((name) => {
			const item = document.createElement("li");
			const remove = document.createElement("button");
			remove.type = "button";
			remove.textContent = `${name} ×`;
			remove.setAttribute("aria-label", `Quitar ${name}`);
			remove.addEventListener("click", () => {
				pantry.splice(pantry.indexOf(name), 1);
				render();
				input.focus();
			});
			item.append(remove);
			return item;
		}),
	);
	const found = rank(await index, pantry);
	matches.replaceChildren(
		...found.slice(0, MAX).map(({ recipe, used, missing }) => {
			const item = document.createElement("li");
			const link = document.createElement("a");
			const note = document.createElement("span");
			link.href = (recipe as Entry).href;
			link.textContent = (recipe as Entry).title;
			note.className = "muted";
			note.textContent = ` — usa ${used} de ${pantry.length}, ${missing ? `faltan ${missing}` : "no falta nada"}`;
			item.append(link, note);
			return item;
		}),
	);
	count.textContent = !pantry.length
		? ""
		: found.length > MAX
			? `${found.length} recetas; las ${MAX} que mejor encajan:`
			: `${found.length} ${found.length === 1 ? "receta" : "recetas"}`;
}

/** Añade si no está, sea cual sea la forma en que se escribió. */
function add(name: string) {
	if (normalize(name) && !pantry.some((p) => idOf(p) === idOf(name)))
		pantry.push(name);
}

for (const pick of picks) {
	pick.addEventListener("click", () => {
		const id = pick.dataset.ingredient ?? "";
		const at = pantry.findIndex((p) => idOf(p) === id);
		if (at < 0) pantry.push(id);
		else pantry.splice(at, 1);
		render();
	});
}

form.addEventListener("submit", (event) => {
	event.preventDefault();
	// Se puede pegar una lista separada por comas.
	for (const part of input.value.split(",")) add(part.trim());
	input.value = "";
	render();
});

render();
