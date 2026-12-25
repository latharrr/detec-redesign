import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSell, isMobile, MAX_PHOTO } from "./sell.ts";

const form = (over: Record<string, string> = {}, photos = [new File(["x"], "a.jpg", { type: "image/jpeg" })]) => {
  const f = new FormData();
  const base = { kind: "cameras", name: "Asha", phone: "98765 43210", whatsapp: "98765 43210", model: "Canon EOS R8", condition: "Good", price: "85,000" };
  for (const [k, v] of Object.entries({ ...base, ...over })) f.set(k, v);
  photos.forEach((p) => f.append("photos", p));
  return f;
};
const bad = (f: FormData) => Object.keys(checkSell(f).errors);

test("a complete request passes with optional fields empty", () => {
  assert.deepEqual(bad(form()), []);
});

test("phone formats", () => {
  for (const ok of ["9876543210", "+91 98765 43210", "09876543210", "91-9876543210"]) assert.ok(isMobile(ok), ok);
  for (const no of ["", "12345", "1234567890", "98765432100"]) assert.ok(!isMobile(no), no);
});

test("each bad field is reported", () => {
  assert.deepEqual(bad(form({ name: "", phone: "123", whatsapp: "9", model: "", condition: "Mint", shutter: "lots", price: "0" })), ["model", "condition", "shutter", "price", "name", "phone", "whatsapp"]);
});

test("photo rules", () => {
  const jpg = (size = 1) => new File([new Uint8Array(size)], "a.jpg", { type: "image/jpeg" });
  assert.deepEqual(bad(form({}, [])), ["photos"]);
  assert.deepEqual(bad(form({}, Array.from({ length: 7 }, () => jpg()))), ["photos"]);
  assert.deepEqual(bad(form({}, [new File(["x"], "a.svg", { type: "image/svg+xml" })])), ["photos"]);
  assert.deepEqual(bad(form({}, [jpg(MAX_PHOTO + 1)])), ["photos"]);
});

test("each category asks for its own fields and drops the rest", () => {
  const laptop = { kind: "laptops", battery: "91%", memory: "16 GB", shutter: "lots" };
  const { errors, fields } = checkSell(form(laptop));
  assert.deepEqual(errors, {});
  assert.equal(fields.battery, "91%");
  assert.ok(!("shutter" in fields));
  assert.deepEqual(bad(form({ kind: "laptops", battery: "140" })), ["battery"]);
  assert.deepEqual(bad(form({ kind: "home", condition: "Unused, box opened" })), ["completeness"]);
  assert.deepEqual(bad(form({ kind: "boats" })), ["kind"]);
});
