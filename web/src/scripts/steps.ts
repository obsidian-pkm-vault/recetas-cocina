// Ingredientes con casilla; los pasos se tachan al pulsarlos. Sin JavaScript la receta se lee igual.
const SKIP =
	/^(notas|descripción|consejos?|fuentes|referencias|video|conservación|consumo)/i;
const key = `done:${location.pathname}`;

interface Item {
	node: HTMLElement;
	ingredient: boolean;
}

function markable(recipe: HTMLElement): Item[] {
	const found: Item[] = [];
	let skip = false;
	// Nivel del encabezado "Ingredientes" abierto; 0 si no hay ninguno.
	let level = 0;
	for (const node of recipe.children) {
		const heading = node.tagName.match(/^H([2-4])$/);
		if (heading) {
			const depth = Number(heading[1]);
			const text = node.textContent ?? "";
			if (depth === 2) skip = SKIP.test(text);
			if (/^ingrediente/i.test(text)) level = depth;
			else if (depth <= level) level = 0;
		} else if (skip) continue;
		else if (node.tagName === "UL" || node.tagName === "OL") {
			for (const li of node.querySelectorAll("li"))
				found.push({ node: li, ingredient: level > 0 });
		} else if (node.tagName === "P" && !node.querySelector("a")) {
			found.push({ node: node as HTMLElement, ingredient: level > 0 });
		}
	}
	return found;
}

/** Mete el texto propio del elemento, sin sus sublistas, en un <span>. */
function wrapText(item: HTMLElement): HTMLSpanElement {
	const text = document.createElement("span");
	const own = [...item.childNodes].filter(
		(n) => !(n instanceof HTMLUListElement || n instanceof HTMLOListElement),
	);
	text.append(...own);
	item.prepend(text);
	item.classList.add("step");
	return text;
}

interface Control {
	get: () => boolean;
	set: (done: boolean) => void;
}

function checkbox({ node }: Item, onChange: () => void): Control {
	const text = wrapText(node);
	const label = document.createElement("label");
	const box = document.createElement("input");
	box.type = "checkbox";
	box.addEventListener("change", onChange);
	label.append(box, text);
	node.prepend(label);
	node.classList.add("ingredient");
	return {
		get: () => box.checked,
		set: (done) => {
			box.checked = done;
		},
	};
}

/** Sin casilla a la vista: se pulsa el propio texto, o Intro y espacio con el teclado. */
function toggle({ node }: Item, onChange: () => void): Control {
	const text = wrapText(node);
	// Un paso con enlaces no puede ser un botón (quedaría un control dentro de otro):
	// lleva uno aparte, oculto a la vista, para el teclado y el lector de pantalla.
	let button: HTMLElement = text;
	if (text.querySelector("a")) {
		button = document.createElement("button");
		button.className = "visually-hidden";
		button.textContent = "Marcar paso";
		node.prepend(button);
	} else {
		text.tabIndex = 0;
		text.setAttribute("role", "button");
	}
	const get = () => text.classList.contains("done");
	const set = (done: boolean) => {
		text.classList.toggle("done", done);
		button.setAttribute("aria-pressed", String(done));
	};
	set(false);
	const flip = () => {
		set(!get());
		onChange();
	};
	text.addEventListener("click", (event) => {
		// No tachar al seguir un enlace ni al seleccionar texto para copiarlo.
		if (!(event.target as Element).closest("a") && !getSelection()?.toString())
			flip();
	});
	// Un <button> ya responde a Intro y espacio; el texto con role="button", no.
	if (button !== text) button.addEventListener("click", flip);
	else
		text.addEventListener("keydown", (event) => {
			if (event.key !== "Enter" && event.key !== " ") return;
			event.preventDefault();
			flip();
		});
	return { get, set };
}

const recipe = document.getElementById("recipe");
if (recipe) {
	const reset = document.getElementById("reset") as HTMLButtonElement;
	const controls: Control[] = [];
	const save = () => {
		const done = controls.flatMap((control, i) => (control.get() ? [i] : []));
		sessionStorage.setItem(key, JSON.stringify(done));
		reset.hidden = done.length === 0;
	};
	const saved = new Set<number>(
		JSON.parse(sessionStorage.getItem(key) ?? "[]"),
	);
	for (const [i, item] of markable(recipe).entries()) {
		const control = item.ingredient ? checkbox(item, save) : toggle(item, save);
		control.set(saved.has(i));
		controls.push(control);
	}
	reset.addEventListener("click", () => {
		for (const control of controls) control.set(false);
		save();
	});
	save();
}
