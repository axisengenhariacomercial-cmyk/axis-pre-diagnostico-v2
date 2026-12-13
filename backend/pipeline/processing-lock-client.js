"use strict";

function createProcessingLockClient({ endpoint, token, fetchImpl = globalThis.fetch }) {
  const base = String(endpoint || "").replace(/\/$/, "");
  const secret = String(token || "");
  if (!/^https:\/\//.test(base)) throw new Error("Endpoint HTTPS do controle de processamento é obrigatório.");
  if (!secret) throw new Error("Token do controle de processamento é obrigatório.");
  if (typeof fetchImpl !== "function") throw new Error("Implementação fetch indisponível.");

  async function request(payload) {
    const response = await fetchImpl(base + "/internal/processing", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + secret,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || "Falha no controle de processamento.");
      error.status = response.status;
      error.details = data;
      throw error;
    }
    return data;
  }

  return Object.freeze({
    get(submissionId) {
      return request({ action: "get", submissionId });
    },
    transition(submissionId, nextStatus, metadata = {}) {
      return request({ action: "transition", submissionId, nextStatus, ...metadata });
    }
  });
}

module.exports = { createProcessingLockClient };
