// Marcar ingredientes y pasos hechos. Sin JavaScript la receta se lee igual.
const SKIP =
	/^(notas|descripción|consejos?|fuentes|referencias|video|conservación|consumo)/i;
const key = `done:${location.pathname}`;

function markable(recipe: HTMLElement): HTMLElement[] {
	const found: HTMLElement[] = [];
	let skip = false;
	for (const node of recipe.children) {
		if (node.tagName === "H2") skip = SKIP.test(node.textContent ?? "");
		else if (skip) continue;
		else if (node.tagName === "UL" || node.tagName === "OL")
			found.push(...node.querySelectorAll("li"));
		else if (node.tagName === "P" && !node.querySelector("a"))
			found.push(node as HTMLElement);
	}
	return found;
}

/** Pone una casilla delante del texto del elemento, sin incluir sus sublistas. */
function addCheckbox(item: HTMLElement): HTMLInputElement {
	const label = document.createElement("label");
	const box = document.createElement("input");
	const text = document.createElement("span");
	box.type = "checkbox";
	const own = [...item.childNodes].filter(
		(n) => !(n instanceof HTMLUListElement || n instanceof HTMLOListElement),
	);
	text.append(...own);
	label.append(box, text);
	item.prepend(label);
	item.classList.add("step");
	return box;
}

const recipe = document.getElementById("recipe");
if (recipe) {
	const reset = document.getElementById("reset") as HTMLButtonElement;
	const boxes = markable(recipe).map(addCheckbox);
	const done = new Set<number>(JSON.parse(sessionStorage.getItem(key) ?? "[]"));

	const save = () => {
		const checked = boxes.flatMap((box, i) => (box.checked ? [i] : []));
		sessionStorage.setItem(key, JSON.stringify(checked));
		reset.hidden = checked.length === 0;
	};
	for (const [i, box] of boxes.entries()) {
		box.checked = done.has(i);
		box.addEventListener("change", save);
	}
	reset.addEventListener("click", () => {
		for (const box of boxes) box.checked = false;
		save();
	});
	save();
}
