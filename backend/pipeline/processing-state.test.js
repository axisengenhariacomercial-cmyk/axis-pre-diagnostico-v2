"use strict";
const assert = require("node:assert/strict");
const { STATUS, canStartProcessing, transition } = require("./processing-state");

assert.equal(canStartProcessing(null).allowed, true);
assert.equal(canStartProcessing({ status: STATUS.PENDING }).allowed, true);
assert.equal(canStartProcessing({ status: STATUS.SENT }).allowed, false);
assert.equal(canStartProcessing({ status: STATUS.SEND_STARTED }).allowed, false);
assert.equal(canStartProcessing({ status: STATUS.MANUAL_REVIEW }).allowed, false);
assert.equal(canStartProcessing({ status: STATUS.ERROR, failure_before_send: true }).allowed, false);
assert.equal(canStartProcessing({ status: STATUS.ERROR, failure_before_send: true }, { retryApproved: true }).allowed, true);
assert.equal(canStartProcessing({ status: STATUS.ERROR, failure_before_send: false }, { retryApproved: true }).allowed, false);

assert.throws(() => transition(null, STATUS.PROCESSING), /Transição não permitida/);
assert.equal(transition({ status: STATUS.PENDING, token: "t1" }, STATUS.PROCESSING).status, STATUS.PROCESSING);
assert.equal(transition({ status: STATUS.PROCESSING }, STATUS.REPORT_READY).status, STATUS.REPORT_READY);
assert.equal(transition({ status: STATUS.REPORT_READY }, STATUS.SEND_STARTED).status, STATUS.SEND_STARTED);
assert.throws(() => transition({ status: STATUS.SEND_STARTED }, STATUS.SENT), /resendMessageId/);
assert.equal(transition({ status: STATUS.SEND_STARTED }, STATUS.SENT, { resendMessageId: "resend-123", recipient: "cliente@example.com" }).resend_message_id, "resend-123");
assert.throws(() => transition({ status: STATUS.SEND_STARTED }, STATUS.MANUAL_REVIEW), /motivo/);
assert.equal(transition({ status: STATUS.SEND_STARTED }, STATUS.MANUAL_REVIEW, { reason: "Timeout após requisição" }).status, STATUS.MANUAL_REVIEW);
assert.throws(() => transition({ status: STATUS.PROCESSING }, STATUS.ERROR), /comprovada/);
assert.equal(transition({ status: STATUS.PROCESSING }, STATUS.ERROR, { failureBeforeSend: true }).failure_before_send, true);
assert.throws(() => transition({ status: STATUS.ERROR, failure_before_send: true }, STATUS.PROCESSING), /autorização explícita/);
assert.equal(transition({ status: STATUS.ERROR, failure_before_send: true }, STATUS.PROCESSING, { retryApproved: true }).status, STATUS.PROCESSING);
assert.throws(() => transition({ status: STATUS.SENT }, STATUS.PROCESSING), /Transição não permitida/);

process.stdout.write("processing-state: todos os testes passaram.\n");
