import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRecipe, slugify } from "../src/lib/recipes.js";

test("slugify quita acentos y signos", () => {
	assert.equal(
		slugify("Espinacas guisadas (o acelgas)"),
		"espinacas-guisadas-o-acelgas",
	);
});

test("unifica encabezados y recoge ingredientes, fuente y foto", () => {
	const recipe = parseRecipe(
		"comidas/platos/carnes/pollo.md",
		'---\ntitle: "Pollo"\ntags: ["carnes"]\nsource: "https://example.com/pollo"\n---\n\n# Pollo\n\n![x](img/platos/pollo.jpg)\n\n**Source:** https://example.com/pollo\n\n## Ingredients\n\n- 1count pollo\n\n## Instructions\n\n1. Asar.\n',
	);
	assert.equal(recipe.slug, "comidas/platos/carnes/pollo");
	assert.equal(recipe.source, "https://example.com/pollo");
	assert.equal(recipe.image, "img/platos/pollo.jpg");
	assert.deepEqual(recipe.ingredients, ["1 pollo"]);
	assert.deepEqual(
		recipe.sections.map((s) => s.text),
		["Ingredientes", "Preparación"],
	);
	assert.doesNotMatch(recipe.html, /<h1|<img|Source:/);
});

test("acepta la cabecera antigua y no copia HTML incrustado", () => {
	const recipe = parseRecipe(
		"bebidas/cafes.md",
		"---\nnombre: Café\netiquetas: #cafe, #bebida\n---\n\n<script>alert(1)</script>\n\nTexto.\n",
	);
	assert.equal(recipe.title, "Café");
	assert.deepEqual(recipe.tags, ["cafe", "bebida"]);
	assert.doesNotMatch(recipe.html, /script/);
});
