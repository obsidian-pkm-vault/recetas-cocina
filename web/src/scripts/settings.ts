// Tamaño de letra, tema y contraste: atributos data-* en <html>, guardados en el navegador.
const root = document.documentElement;
const form = document.querySelector<HTMLFormElement>(".settings form");

for (const input of form?.querySelectorAll("input") ?? []) {
	if ((root.dataset[input.name] ?? "") === input.value) input.checked = true;
}

form?.addEventListener("change", () => {
	const prefs: Record<string, string> = {};
	for (const [key, value] of new FormData(form)) {
		if (value) root.dataset[key] = prefs[key] = String(value);
		else delete root.dataset[key];
	}
	localStorage.setItem("prefs", JSON.stringify(prefs));
});
