import test from "node:test";
import assert from "node:assert/strict";
import { createOpaqueToken, hashAuthToken, safeTokenHashEqual } from "../utils/authTokens.js";

test("auth tokens are random and can only be matched through their hash", () => {
  const first = createOpaqueToken();
  const second = createOpaqueToken();

  assert.equal(first.length, 64);
  assert.notEqual(first, second);
  assert.equal(hashAuthToken(first).length, 64);
  assert.equal(safeTokenHashEqual(first, hashAuthToken(first)), true);
  assert.equal(safeTokenHashEqual(second, hashAuthToken(first)), false);
  assert.equal(safeTokenHashEqual(first, undefined), false);
});
