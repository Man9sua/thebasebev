import assert from "node:assert/strict";
import test from "node:test";
import { readAlsoPosts } from "../src/data/read-also";

test("read next: articles about the line first, newest first, always three", () => {
  const posts = readAlsoPosts("matcha");
  assert.equal(posts.length, 3);
  assert.ok(posts[0].products?.some((product) => product.slug === "matcha"));
  assert.ok(posts[0].published >= posts[1].published || !posts[1].products?.some((p) => p.slug === "matcha"));
  assert.equal(readAlsoPosts("no-such-line").length, 3);
  assert.equal(new Set(readAlsoPosts("chocolate").map((post) => post.path)).size, 3);
});
