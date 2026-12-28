// "¿Qué cocino con lo que tengo?": catálogo de ingredientes y puntuación de recetas.
import { normalize } from "./recipes.js";

/**
 * names: cómo se llama lo mismo (las notas mezclan el español de España y el de América).
 * includes: lo que también vale al elegirlo ("Pescado" encuentra "merluza", no al revés).
 */
const item = (label, icon, names = [], includes = []) => ({
	label,
	icon,
	names: [label, ...names],
	includes,
});

export const CATALOG = {
	Verduras: [
		item("Cebolla", "cebolla", [], ["cebolleta"]),
		item("Ajo", "ajo"),
		item("Tomate", "tomate"),
		item("Patata", "papas", ["papa"]),
		item("Zanahoria", "verduras"),
		item("Pimiento", "pimiento", ["morrón"]),
		item("Calabacín", "calabacin", ["zapallito"]),
		item("Calabaza", "calabaza", ["zapallo"]),
		item("Champiñón", "champinon", [], ["seta"]),
		item("Espinaca", "hoja", [], ["acelga"]),
		item("Puerro", "puerro"),
		item("Perejil", "hoja"),
	],
	Frutas: [
		item("Limón", "limon"),
		item("Manzana", "manzana"),
		item("Plátano", "platano", ["banana"]),
	],
	"Carne y pescado": [
		item("Pollo", "pollo"),
		item("Ternera", "carnes", [], ["carne"]),
		item("Cerdo", "cerdo", [], ["jamón", "bacon", "panceta"]),
		item("Chorizo", "chorizo"),
		item("Pescado", "pescados", [], ["merluza", "bacalao", "salmón", "atún"]),
		item("Gamba", "gambas", ["camarón", "langostino"]),
	],
	"Huevos y lácteos": [
		item("Huevo", "huevo", [], ["yema", "clara"]),
		item("Leche", "leche"),
		item("Queso", "queso", [], ["mozzarella", "parmesano"]),
		item("Mantequilla", "mantequilla", ["manteca"]),
		item("Nata", "nata", ["crema de leche"]),
	],
	Despensa: [
		item("Harina", "harina"),
		item("Azúcar", "azucar"),
		item("Arroz", "arroces"),
		item("Pasta", "pastas", [], ["espagueti", "fideo", "macarrón"]),
		item("Pan", "panes"),
		item(
			"Legumbres",
			"legumbres",
			["legumbre"],
			["lenteja", "garbanzo", "alubia"],
		),
		item("Guisante", "legumbres", ["arveja"]),
		item("Nuez", "nueces", ["nueces"], ["almendra"]),
		item("Chocolate", "chocolate", [], ["cacao"]),
		item("Vino", "vino"),
		item("Vinagre", "salsas"),
		item("Caldo", "guiso-potaje"),
	],
};

const ITEMS = Object.values(CATALOG).flat();

// Se dan por hechos en cualquier cocina: no cuentan como algo que falte.
const STAPLES = ["sal", "agua", "aceite", "pimienta"];

const stemOf = (term) => normalize(term).replace(/(es|s)$/, "");
const find = (term) =>
	ITEMS.find((i) => i.names.some((name) => stemOf(name) === stemOf(term)));

/** Identifica un ingrediente escrito de cualquier forma: "huevos" y "Huevo" son el mismo. */
export const idOf = (term) => find(term)?.label ?? stemOf(term);

/** Palabra entera en singular o plural: "ajo" no coincide con "ajonjoli". */
export function matcher(term) {
	const found = find(term);
	const terms = found ? [...found.names, ...found.includes] : [term];
	const stems = terms.map(stemOf).filter(Boolean);
	return stems.length
		? new RegExp(`\\b(${stems.join("|")})(e|es|s)?\\b`)
		: null;
}

const STAPLE_PATTERNS = STAPLES.map(matcher);

/**
 * @param {{ ingredients: string[] }[]} recipes Ingredientes ya normalizados.
 * @param {string[]} pantry Lo que hay en casa.
 * Devuelve las recetas que usan algo de la despensa: primero las que aprovechan más
 * cosas y, a igualdad, las que piden menos ingredientes de fuera.
 */
export function rank(recipes, pantry) {
	const have = pantry.map(matcher).filter((pattern) => pattern !== null);
	return recipes
		.map((recipe) => ({
			recipe,
			used: have.filter((p) => recipe.ingredients.some((i) => p.test(i)))
				.length,
			missing: recipe.ingredients.filter(
				(i) => ![...have, ...STAPLE_PATTERNS].some((p) => p?.test(i)),
			).length,
		}))
		.filter((result) => result.used > 0)
		.sort((a, b) => b.used - a.used || a.missing - b.missing);
}
