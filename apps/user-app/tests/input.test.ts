import assert from "node:assert/strict";
import { test } from "node:test";
import { isValidAmount } from "../app/lib/amount";
import { toCsv } from "../app/lib/csv";
import { filterQuery, parseFilters } from "../app/lib/filters";
import { cleanAmountInput, parseRupees } from "../app/lib/format";
import { isMobileNumber, safeNext } from "../app/lib/phone";

test("amounts", () => {
    assert.equal(parseRupees("25.50"), 2550);
    for (const bad of ["", "0", "-5", "1.234", "abc"]) assert.equal(parseRupees(bad), null);
    assert.equal(cleanAmountInput("a1.2.345"), "1.23");
    assert.equal(isValidAmount(2_147_483_648), false);
});

test("phone numbers and return paths", () => {
    assert.equal(isMobileNumber("9876543210"), true);
    assert.equal(isMobileNumber("1000000001"), false);
    assert.equal(safeNext("/p2p?to=9876543210"), "/p2p?to=9876543210");
    for (const bad of ["https://evil.example", "//evil.example", "/profile", undefined]) assert.equal(safeNext(bad), "/dashboard");
});

test("CSV export neutralises formulas", () => {
    const csv = toCsv([{ key: "k", id: 1, kind: "sent", time: new Date(0), amount: 100, party: "=HYPERLINK(1)", note: 'say "hi"', status: "Success" }]);
    assert.match(csv, /"'=HYPERLINK\(1\)"/);
    assert.match(csv, /"say ""hi"""/);
    assert.match(csv, /,-1\.00$/);
});

test("transaction filters ignore unexpected URL values", () => {
    assert.deepEqual(parseFilters({ type: "sent", q: " rent ", page: "3" }), { kind: "sent", search: "rent", page: 3 });
    assert.deepEqual(parseFilters({ type: "admin", q: ["a", "b"], page: "-2" }), { kind: undefined, search: "", page: 1 });
    assert.equal(filterQuery({ kind: "sent", search: "a&b", page: 2 }), "?type=sent&q=a%26b&page=2");
    assert.equal(filterQuery({ page: 1 }), "");
});
