import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { countActivity, findActivity } from "../activity";
import { cleanupDemoAccounts } from "../demoCleanup";
import db from "../index";
import { hashPin, verifyPin } from "../pin";
import { expireDeposits } from "../expire";
import { allow } from "../rateLimit";
import { settleDeposit } from "../settle";
import { payRequest, transferMoney } from "../transfer";

// These tests erase data, so they refuse to run against anything but a test database
if (!/_test(\?|$)/.test(process.env.DATABASE_URL ?? "")) {
    throw new Error("Set DATABASE_URL to a database whose name ends in _test");
}

async function user(number: string, amount: number) {
    return (await db.user.create({ data: { number, password: "x", Balance: { create: { amount, locked: 0 } } } })).id;
}
const balance = async (userId: number) => (await db.balance.findUniqueOrThrow({ where: { userId } })).amount;
const deposit = (userId: number, token: string, startTime = new Date()) =>
    db.onRampTransaction.create({ data: { userId, token, startTime, amount: 500, status: "Processing", provider: "HDFC Bank" } });

beforeEach(async () => {
    await db.$transaction([db.moneyRequest.deleteMany(), db.p2pTransfer.deleteMany(), db.onRampTransaction.deleteMany(), db.balance.deleteMany(), db.user.deleteMany(), db.rateLimit.deleteMany()]);
});
after(() => db.$disconnect());

test("moves money and records the transfer", async () => {
    const a = await user("a", 1000), b = await user("b", 0);
    assert.equal(await transferMoney(db, { fromId: a, toId: b, amount: 400 }), "sent");
    assert.deepEqual([await balance(a), await balance(b)], [600, 400]);
    assert.equal(await db.p2pTransfer.count(), 1);
});

test("rejects negative, zero, fractional, self and oversized transfers", async () => {
    const a = await user("a", 1000), b = await user("b", 1000);
    for (const amount of [-500, 0, 1.5]) assert.equal(await transferMoney(db, { fromId: a, toId: b, amount }), "unavailable");
    assert.equal(await transferMoney(db, { fromId: a, toId: a, amount: 10 }), "unavailable");
    assert.equal(await transferMoney(db, { fromId: a, toId: b, amount: 1001 }), "insufficient");
    assert.deepEqual([await balance(a), await balance(b)], [1000, 1000]);
});

test("concurrent transfers cannot overspend", async () => {
    const a = await user("a", 1000), b = await user("b", 0);
    const results = await Promise.all([1, 2, 3].map(() => transferMoney(db, { fromId: a, toId: b, amount: 700 })));
    assert.equal(results.filter(r => r === "sent").length, 1);
    assert.deepEqual([await balance(a), await balance(b)], [300, 700]);
});

test("a repeated request id sends only once", async () => {
    const a = await user("a", 1000), b = await user("b", 0);
    const results = await Promise.all([1, 2].map(() => transferMoney(db, { fromId: a, toId: b, amount: 100, requestId: "same" })));
    assert.deepEqual(results.sort(), ["duplicate", "sent"]);
    assert.equal(await balance(b), 100);
});

test("a deposit is credited once", async () => {
    const a = await user("a", 0);
    await deposit(a, "t");
    const results = await Promise.all([1, 2, 3].map(() => settleDeposit(db, "t", "Success")));
    assert.equal(results.filter(Boolean).length, 1);
    assert.equal(await balance(a), 500);
});

test("old deposits expire and cannot be credited", async () => {
    const a = await user("a", 0);
    await deposit(a, "old", new Date(Date.now() - 25 * 60 * 60 * 1000));
    assert.equal(await settleDeposit(db, "old", "Success"), false);
    assert.equal((await expireDeposits(db, a)).count, 1);
    assert.equal(await balance(a), 0);
});

test("a money request is paid once, only by its payer, and survives a failed payment", async () => {
    const requester = await user("a", 0), payer = await user("b", 100), stranger = await user("c", 1000);
    const { id } = await db.moneyRequest.create({ data: { requesterId: requester, payerId: payer, amount: 300 } });
    assert.equal(await payRequest(db, id, stranger), "unavailable");
    assert.equal(await payRequest(db, id, payer), "insufficient");
    assert.equal((await db.moneyRequest.findUniqueOrThrow({ where: { id } })).status, "Pending");
    await db.balance.update({ where: { userId: payer }, data: { amount: 1000 } });
    const results = await Promise.all([payRequest(db, id, payer), payRequest(db, id, payer)]);
    assert.deepEqual(results.sort(), ["sent", "unavailable"]);
    assert.deepEqual([await balance(payer), await balance(requester)], [700, 300]);
});

test("rate limit blocks after the allowance and resets", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await allow(db, "k", 3, 60));
    assert.deepEqual(results, [true, true, true, false]);
    await db.rateLimit.update({ where: { key: "k" }, data: { resetAt: new Date(Date.now() - 1000) } });
    assert.equal(await allow(db, "k", 3, 60), true);
});

test("transaction PIN locks after repeated wrong guesses and resets on success", async () => {
    const a = await user("a", 0);
    assert.equal(await verifyPin(db, a, "1234"), "missing");
    await db.user.update({ where: { id: a }, data: { pinHash: await hashPin("4821") } });
    for (let i = 0; i < 4; i++) assert.equal(await verifyPin(db, a, "0000"), "wrong");
    assert.equal(await verifyPin(db, a, "4821"), "ok");
    const guesses = await Promise.all(Array.from({ length: 8 }, () => verifyPin(db, a, "0000")));
    assert.equal(guesses.filter(r => r === "wrong").length, 5);
    assert.equal(await verifyPin(db, a, "4821"), "locked");
});

test("demo and real accounts cannot exchange money", async () => {
    const real = await user("a", 1000), demo = await user("2000000001", 1000);
    await db.user.update({ where: { id: demo }, data: { isDemo: true } });
    assert.equal(await transferMoney(db, { fromId: real, toId: demo, amount: 10 }), "unavailable");
    assert.equal(await transferMoney(db, { fromId: demo, toId: real, amount: 10 }), "unavailable");
});

test("cleanup removes only old demo visitors that never dealt with real users", async () => {
    const old = new Date(Date.now() - 25 * 60 * 60 * 1000);
    const make = async (number: string, isDemo: boolean, createdAt: Date) => {
        const id = await user(number, 1000);
        await db.user.update({ where: { id }, data: { isDemo, createdAt } });
        return id;
    };
    const contact = await make("1000000001", true, old);
    const expired = await make("2000000001", true, old);
    await make("2000000002", true, new Date());
    await make("2222222222", false, old);
    const mixed = await make("2000000003", true, old);
    const real = await make("9000000001", false, old);
    await db.p2pTransfer.create({ data: { fromUserId: mixed, toUserId: real, amount: 1, timestamp: old } });
    await transferMoney(db, { fromId: expired, toId: contact, amount: 5 });
    await deposit(expired, "demo-t");

    assert.equal(await cleanupDemoAccounts(db), 1);
    const left = (await db.user.findMany({ select: { number: true } })).map(u => u.number).sort();
    assert.deepEqual(left, ["1000000001", "2000000002", "2000000003", "2222222222", "9000000001"]);
});

test("activity is paged, filtered and searched across deposits and transfers", async () => {
    const me = await user("9000000001", 0), friend = await user("9000000002", 0), other = await user("9000000003", 0);
    await db.user.update({ where: { id: friend }, data: { name: "Priya" } });
    const at = (minute: number) => new Date(Date.UTC(2026, 0, 1, 0, minute));
    await deposit(me, "p1", at(1));
    await db.p2pTransfer.createMany({ data: [
        { fromUserId: me, toUserId: friend, amount: 1, note: "100% fun", timestamp: at(2) },
        { fromUserId: friend, toUserId: me, amount: 2, note: "100 fun", timestamp: at(3) },
        { fromUserId: friend, toUserId: other, amount: 3, note: "not mine", timestamp: at(4) },
    ] });

    assert.equal(await countActivity(db, me), 3);
    const first = await findActivity(db, me, {}, 2, 0), second = await findActivity(db, me, {}, 2, 2);
    assert.deepEqual([...first, ...second].map(r => r.kind), ["received", "sent", "deposit"]);
    assert.deepEqual((await findActivity(db, me, { kind: "sent" })).map(r => r.amount), [1]);
    assert.equal(await countActivity(db, me, { search: "priya" }), 2);
    // Wildcard characters are searched literally
    assert.equal(await countActivity(db, me, { search: "100%" }), 1);
    assert.equal(await countActivity(db, me, { search: "_" }), 0);
    assert.equal(await countActivity(db, me, { search: "not mine" }), 0);
    assert.equal(await countActivity(db, me, { since: at(3) }), 1);
});
