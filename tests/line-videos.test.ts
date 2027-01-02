import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { LINE_PAGES } from "../src/data/line-pages";
import { videosForLine } from "../src/data/line-videos";
import { withByteRange } from "../src/lib/byte-range";
import { skuPagesForLine } from "../src/lib/sku-pages";

const ask = (range?: string) => withByteRange(
  new Request("https://thebasebev.com/videos/x.mp4", { headers: range ? { Range: range } : {} }),
  new Response("0123456789", { headers: { "Content-Type": "video/mp4" } }),
);

test("a video asked for in pieces comes back in pieces, as iPhone Safari needs", async () => {
  for (const [range, body, header] of [
    ["bytes=0-1", "01", "bytes 0-1/10"],
    ["bytes=4-", "456789", "bytes 4-9/10"],
    ["bytes=8-99", "89", "bytes 8-9/10"],
    ["bytes=-3", "789", "bytes 7-9/10"],
  ]) {
    const response = await ask(range);
    assert.equal(response.status, 206, range);
    assert.equal(response.headers.get("Content-Range"), header);
    assert.equal(response.headers.get("Content-Length"), String(body.length));
    assert.equal(response.headers.get("Content-Type"), "video/mp4");
    assert.equal(await response.text(), body);
  }
  assert.equal((await ask("bytes=10-")).status, 416);
  assert.equal((await ask()).status, 200);
  assert.equal((await ask("bytes=0-1,4-5")).status, 200);
});

test("every line video has its files, a light weight and a product of its own", () => {
  const videos = Object.keys(LINE_PAGES).flatMap(videosForLine);
  assert.equal(videos.length, 5);
  for (const { line, flavour, file } of videos) {
    assert.ok(fs.statSync(`public/videos/${file}.mp4`).size < 1_500_000, file);
    assert.ok(fs.existsSync(`public/videos/${file}.webp`), file);
    assert.ok(skuPagesForLine(line).some((page) => page.content.flavour === flavour), `${line} ${flavour}`);
  }
});
