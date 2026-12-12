"use strict";

const STATUS = Object.freeze({
  PENDING: "PENDENTE",
  PROCESSING: "PROCESSANDO",
  REPORT_READY: "RELATORIO_GERADO",
  SEND_STARTED: "ENVIO_INICIADO",
  SENT: "ENVIADO",
  ERROR: "ERRO",
  MANUAL_REVIEW: "REVISAO_MANUAL"
});

const ALLOWED = Object.freeze({
  [STATUS.PENDING]: [STATUS.PROCESSING],
  [STATUS.PROCESSING]: [STATUS.REPORT_READY, STATUS.ERROR],
  [STATUS.REPORT_READY]: [STATUS.SEND_STARTED],
  [STATUS.SEND_STARTED]: [STATUS.SENT, STATUS.MANUAL_REVIEW],
  [STATUS.ERROR]: [STATUS.PROCESSING],
  [STATUS.SENT]: [],
  [STATUS.MANUAL_REVIEW]: []
});

function canStartProcessing(record, options = {}) {
  if (!record) return { allowed: true, reason: "Nova submissão ainda sem controle." };
  if (record.status === STATUS.PENDING) return { allowed: true, reason: "Submissão pendente." };
  if (record.status === STATUS.ERROR &&
      record.failure_before_send === true &&
      options.retryApproved === true) {
    return { allowed: true, reason: "Nova tentativa explicitamente autorizada após falha anterior ao envio." };
  }
  return { allowed: false, reason: "Status bloqueia novo processamento automático: " + String(record.status || "ausente") + "." };
}

function transition(record, nextStatus, metadata = {}) {
  const current = record && record.status;
  if (!Object.values(STATUS).includes(nextStatus)) {
    throw new Error("Status de destino desconhecido: " + nextStatus);
  }
  if (!current || !ALLOWED[current] || !ALLOWED[current].includes(nextStatus)) {
    throw new Error("Transição não permitida: " + String(current || "NOVO") + " → " + nextStatus + ".");
  }
  if (current === STATUS.ERROR &&
      !(record.failure_before_send === true && metadata.retryApproved === true)) {
    throw new Error("Retentativa exige falha comprovada antes do envio e autorização explícita.");
  }
  if (current === STATUS.SEND_STARTED && nextStatus === STATUS.SENT && !String(metadata.gmailMessageId || "").trim()) {
    throw new Error("Confirmação de envio exige gmailMessageId.");
  }
  if (current === STATUS.SEND_STARTED && nextStatus === STATUS.MANUAL_REVIEW && !String(metadata.reason || "").trim()) {
    throw new Error("Revisão manual exige motivo registrado.");
  }
  if (current === STATUS.PROCESSING && nextStatus === STATUS.ERROR && metadata.failureBeforeSend !== true) {
    throw new Error("Erro só pode ser reprocessável quando a falha anterior ao envio estiver comprovada.");
  }
  return {
    ...record,
    status: nextStatus,
    ...(nextStatus === STATUS.ERROR ? { failure_before_send: metadata.failureBeforeSend === true } : {}),
    ...(nextStatus === STATUS.SENT ? { gmail_message_id: String(metadata.gmailMessageId).trim() } : {}),
    ...(nextStatus === STATUS.MANUAL_REVIEW ? { last_error: String(metadata.reason).trim() } : {})
  };
}

module.exports = { STATUS, canStartProcessing, transition };
