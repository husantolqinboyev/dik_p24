import test from "node:test";
import assert from "node:assert/strict";
import {
  REPORTER_ID, seedReports, createReport, changeStatus, addMessage,
  messagesForResearcher, reportSummaryForResearcher,
} from "../app/core.mjs";

test("valid researcher report is accepted with a unique new ID", () => {
  const report = createReport({
    title: "Sinov profilidagi ruxsat xatosi",
    asset: "app.northstar.test / profile",
    description: "Demo profilda kutilmagan ruxsat holati qayta ko‘rindi.",
    steps: "1. Demo hisobga kiring. 2. Profil sahifasini oching.",
    severity: "high",
  }, seedReports, new Date("2026-12-09T09:00:00+05:00"));
  assert.equal(report.status, "new");
  assert.equal(report.reporterId, REPORTER_ID);
  assert.equal(report.severity, "high");
  assert.ok(!seedReports.some((entry) => entry.id === report.id));
});

test("incomplete report is rejected before it enters the queue", () => {
  assert.throws(() => createReport({ title: "x", asset: "", description: "short", steps: "too short" }, []), /kamida 8|to‘liq/);
});

test("valid status updates are accepted and unknown statuses are rejected", () => {
  const changed = changeStatus(seedReports[0], "resolved");
  assert.equal(changed.status, "resolved");
  assert.throws(() => changeStatus(seedReports[0], "secret"), /Noma’lum/);
});

test("researcher can see only their reports and messages addressed to them", () => {
  const report = addMessage(seedReports[0], { author: "X. Tolqinboyev", audience: "internal", text: "Jamoa uchun maxfiy qayd" });
  const visible = messagesForResearcher(report);
  assert.ok(visible.every((message) => message.audience === "reporter"));
  assert.ok(!visible.some((message) => message.text.includes("maxfiy")));
  assert.equal(messagesForResearcher(seedReports[2]), null);
  assert.equal(reportSummaryForResearcher(seedReports[2]), null);
});

test("rejecting a malformed audience is not allowed", () => {
  assert.throws(() => addMessage(seedReports[0], { author: "Team", audience: "everyone", text: "Hello" }), /auditoriyasi/);
});
