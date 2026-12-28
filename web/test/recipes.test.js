import assert from "node:assert/strict";
import { test } from "node:test";
import { rank } from "../src/lib/pantry.js";
import { parseRecipe, sectionOf, slugify } from "../src/lib/recipes.js";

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
	assert.match(
		recipe.html,
		/<h2>Ingredientes<\/h2>[\s\S]*<h2>Preparación<\/h2>/,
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

test("recoge ingredientes bajo encabezados de tercer nivel", () => {
	const recipe = parseRecipe(
		"comidas/platos/pizzas/pizza.md",
		"## Receta 1\n\n### Ingredientes para 2\n\n#### Salsa\n\n- tomate\n\n### Instrucciones\n\n- hornear\n",
	);
	assert.deepEqual(recipe.ingredients, ["tomate"]);
});

test("asigna sección y falla con una carpeta desconocida", () => {
	assert.equal(sectionOf("comidas/postres/tartas"), "postres");
	assert.equal(sectionOf("comidas/platos"), "platos");
	assert.throws(() => sectionOf("comidas/nueva"), /sin sección/);
});

test("la web antigua no cuenta como fuente", () => {
	const recipe = parseRecipe(
		"comidas/postres/flan.md",
		'---\nsource: "https://obsidian-pkm-vault.github.io/recetas-cocina/recetas/postres/flan.html"\n---\n\n- x\n',
	);
	assert.equal(recipe.source, "");
});

test("ordena por lo que se aprovecha y por lo que falta", () => {
	const recipes = [
		{ id: "a", ingredients: ["2 huevos", "harina", "leche", "sal"] },
		{ id: "b", ingredients: ["3 huevos", "2 patatas", "aceite de oliva"] },
		{ id: "c", ingredients: ["semillas de ajonjoli"] },
	];
	const found = rank(recipes, ["huevo", "patata", "ajo"]);
	assert.deepEqual(
		found.map((r) => [r.recipe.id, r.used, r.missing]),
		[
			["b", 2, 0],
			["a", 1, 2],
		],
	);
});

test("entiende que patata y papa son lo mismo", () => {
	const found = rank([{ ingredients: ["4 papas medianas"] }], ["patata"]);
	assert.equal(found.length, 1);
});

test("plurales, y un grupo incluye lo suyo pero no al revés", () => {
	const recipes = [{ ingredients: ["2 tomates", "200 g de merluza"] }];
	assert.equal(rank(recipes, ["tomates"])[0].used, 1);
	assert.equal(rank(recipes, ["Pescado"])[0].used, 1);
	assert.equal(
		rank([{ ingredients: ["pescado blanco"] }], ["merluza"]).length,
		0,
	);
});
