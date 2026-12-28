// "¿Qué cocino con lo que tengo?": puntúa cada receta según los ingredientes disponibles.
import { normalize } from "./recipes.js";

// Se dan por hechos en cualquier cocina: no cuentan como algo que falte.
const STAPLES = ["sal", "agua", "aceite", "pimienta"];

// Las notas mezclan el español de España y el de América.
const SYNONYMS = [
	["patata", "papa"],
	["calabacin", "zapallito"],
	["guisante", "arveja"],
	["pimiento", "morron"],
	["gamba", "camaron", "langostino"],
];

const stemOf = (term) => normalize(term).replace(/(es|s)$/, "");

/** Singular o plural como palabra entera: "ajo" no coincide con "ajonjoli". */
const matcher = (term) => {
	const stem = stemOf(term);
	if (!stem) return null;
	const group = SYNONYMS.find((words) => words.some((w) => stemOf(w) === stem));
	const stems = group ? group.map(stemOf) : [stem];
	return new RegExp(`\\b(${stems.join("|")})(es|s)?\\b`);
};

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
