import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseLsappinfoAsn, parseLsappinfoPid } from "./mac-frontmost.js";

describe("lsappinfo parsing", () => {
  it("reads the ASN that front prints", () => {
    assert.equal(
      parseLsappinfoAsn("ASN:0x0-0x1a2b3-0x0-0x9c4d1\n"),
      "ASN:0x0-0x1a2b3-0x0-0x9c4d1"
    );
  });

  it("ignores blank lines before the ASN", () => {
    assert.equal(parseLsappinfoAsn("\n\nASN:0x0-0x1\n"), "ASN:0x0-0x1");
  });

  it("rejects output that is not an ASN", () => {
    assert.equal(parseLsappinfoAsn("null"), null);
    assert.equal(parseLsappinfoAsn(""), null);
  });

  it("reads the pid between quotes", () => {
    assert.equal(parseLsappinfoPid('"pid"=1234\n'), 1234);
    assert.equal(parseLsappinfoPid('  "pid" = 987 '), 987);
  });

  it("rejects pids that are not positive integers", () => {
    assert.equal(parseLsappinfoPid('"pid"=0'), null);
    assert.equal(parseLsappinfoPid("no pid here"), null);
  });
});
