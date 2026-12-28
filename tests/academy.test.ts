import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { PASS_SCORE, QUESTIONS, gradeTest } from "../src/components/academy/academy-test";

test("every right answer of the Academy test stands in the published recipe it points to", () => {
  for (const question of QUESTIONS) {
    const recipe = JSON.parse(fs.readFileSync(`content/recipes/${question.recipe}.json`, "utf8")) as { title: string; steps: string[] };
    assert.ok(recipe.steps.join(" ").includes(question.proof), `${question.id}: "${question.proof}" is not in ${question.recipe}`);
    assert.equal(question.recipeName, recipe.title);
    const right = question.options[question.answer]!.toLowerCase();
    const figure = /\d+ ?(?:to \d+)?(?: ?(?:g|ml|°C))?/i.exec(right)?.[0] ?? right;
    assert.ok(question.proof.toLowerCase().includes(figure), `${question.id}: the proof does not show "${right}"`);
  }
  assert.equal(new Set(QUESTIONS.map((question) => question.id)).size, QUESTIONS.length);
});

test("8 right answers pass, 7 do not, unanswered questions count as mistakes", () => {
  const first = (count: number) => Object.fromEntries(QUESTIONS.slice(0, count).map((question) => [question.id, question.answer]));
  assert.equal(PASS_SCORE, 8);
  assert.equal(gradeTest(first(8)).passed, true);
  assert.equal(gradeTest(first(7)).passed, false);
  assert.equal(gradeTest({}).score, 0);
  assert.equal(gradeTest(first(10)).mistakes.length, 0);
});
