import test from "node:test";
import assert from "node:assert/strict";
import { bonusMedia } from "../src/lib/bonus-media-schema.ts";
import { bonusContentRows } from "../src/lib/releases.ts";

test("bonus media requires one unambiguous representation", () => {
  const items = ["番組名", "昼公演", "会場名", "2021-02-28"];
  const contents = [{ number: 1, title: "Live", date: "2021-02-28", venue: "会場名" }];
  assert(bonusMedia.safeParse({ medium: "bluray", items }).success);
  assert(bonusMedia.safeParse({ medium: "bluray", contents }).success);
  for (const fields of [{}, { items, contents }, { items: [] }, { contents: [] }, { contents: [contents[0], contents[0]] }]) {
    assert(!bonusMedia.safeParse({ medium: "bluray", ...fields }).success);
  }
});

test("only explicit contents define independent videos; legacy lines stay together", () => {
  const items = ["番組名", "昼公演", "会場名", "2021-02-28"];
  const legacyRows = bonusContentRows(bonusMedia.parse({ medium: "bluray", items }));
  assert.equal(legacyRows.length, 1);
  assert.equal(legacyRows[0].title, "番組名\n昼公演\n会場名\n2021-02-28");
  assert.equal(legacyRows[0].number, undefined);
  assert.equal(legacyRows[0].date, undefined);
  assert.equal(legacyRows[0].href, undefined);

  const contents = [{ number: 1, title: "Live", venue: "会場名", date: "2021-02-28" }, { title: "Making of" }];
  const structuredRows = bonusContentRows(bonusMedia.parse({ medium: "dvd", contents }));
  assert.deepEqual(structuredRows, contents);
  assert(structuredRows.every((row) => row.href === undefined));
});
