import { normalize } from "../lib/recipes.js";
import { recipes, url } from "../lib/site";

export function GET() {
	const index = recipes.map((r) => ({
		title: r.title,
		href: url(r.slug),
		ingredients: r.ingredients.map(normalize),
		text: normalize(
			[r.title, r.category, ...r.tags, ...r.ingredients].join(" "),
		),
	}));
	return new Response(JSON.stringify(index), {
		headers: { "Content-Type": "application/json" },
	});
}
