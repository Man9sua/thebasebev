// Recipe routes for the audits: /recipes, /recipes/<slug> and /recipes/line/<line>
// for every line that has at least one recipe; mirrors src/lib/recipes.ts.
import fs from "node:fs";
import path from "node:path";

const dir = "content/recipes";

export function readRecipeRoutes() {
  const recipes = fs.readdirSync(dir).filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")));
  const lines = [...new Set(recipes.map((recipe) => recipe.line))];
  return ["/recipes", ...recipes.map((recipe) => `/recipes/${recipe.slug}`), ...lines.map((line) => `/recipes/line/${line}`)];
}
