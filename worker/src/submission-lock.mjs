export class SubmissionLock {
  constructor(ctx) { this.ctx = ctx; }

  fetch(request) {
    // Serialize every read/validate/write sequence for this token.
    return this.ctx.blockConcurrencyWhile(async () => {
      if (request.method !== "POST") return Response.json({ error: "Método não permitido." }, { status: 405 });
      let body;
      try { body = await request.json(); } catch { return Response.json({ error: "JSON inválido." }, { status: 400 }); }

      const current = await this.ctx.storage.get("record");
      const now = () => new Date().toISOString();

      if (body.action === "claim") {
        if (current) return Response.json({ acquired: false, status: current.status });
        const record = { status: "REGISTRO_EM_ANDAMENTO", created_at: now(), updated_at: now() };
        await this.ctx.storage.put("record", record);
        return Response.json({ acquired: true, status: record.status });
      }

      if (body.action === "complete") {
        if (!current || current.status !== "REGISTRO_EM_ANDAMENTO") {
          return Response.json({ error: "Estado não permite conclusão." }, { status: 409 });
        }
        const record = { ...current, status: "PENDENTE", updated_at: now() };
        await this.ctx.storage.put("record", record);
        return Response.json({ ok: true, status: record.status });
      }

      if (body.action === "review") {
        if (!current || !["REGISTRO_EM_ANDAMENTO", "PROCESSANDO", "ENVIO_INICIADO"].includes(current.status)) {
          return Response.json({ error: "Estado não permite revisão." }, { status: 409 });
        }
        const reason = String(body.reason || "").trim();
        if (!reason) return Response.json({ error: "Revisão manual exige motivo." }, { status: 400 });
        const record = { ...current, status: "REVISAO_MANUAL", reason, updated_at: now() };
        await this.ctx.storage.put("record", record);
        return Response.json({ ok: true, status: record.status });
      }

      if (body.action === "transition") {
        if (!current) return Response.json({ error: "Submissão não reivindicada." }, { status: 404 });
        const next = String(body.nextStatus || "");
        const allowed = {
          PENDENTE: ["PROCESSANDO"],
          PROCESSANDO: ["RELATORIO_GERADO", "ERRO"],
          RELATORIO_GERADO: ["ENVIO_INICIADO"],
          ENVIO_INICIADO: ["ENVIADO", "REVISAO_MANUAL"],
          ERRO: ["PROCESSANDO"],
          ENVIADO: [],
          REVISAO_MANUAL: []
        };
        if (!allowed[current.status]?.includes(next)) {
          return Response.json({ error: "Transição não permitida.", status: current.status, requested: next }, { status: 409 });
        }
        if (current.status === "ERRO" &&
            !(current.failure_before_send === true && body.retryApproved === true)) {
          return Response.json({ error: "Retentativa exige falha comprovada antes do envio e autorização explícita." }, { status: 409 });
        }
        if (current.status === "PROCESSANDO" && next === "ERRO" && body.failureBeforeSend !== true) {
          return Response.json({ error: "Erro só pode ser reprocessável quando a falha anterior ao envio estiver comprovada." }, { status: 409 });
        }
        if (current.status === "ENVIO_INICIADO" && next === "ENVIADO" && !String(body.gmailMessageId || "").trim()) {
          return Response.json({ error: "Confirmação de envio exige gmailMessageId." }, { status: 400 });
        }
        if (next === "REVISAO_MANUAL" && !String(body.reason || "").trim()) {
          return Response.json({ error: "Revisão manual exige motivo." }, { status: 400 });
        }
        const record = {
          ...current,
          status: next,
          updated_at: now(),
          ...(next === "ERRO" ? { failure_before_send: true, reason: String(body.reason || "Falha antes do envio.") } : {}),
          ...(next === "ENVIADO" ? { gmail_message_id: String(body.gmailMessageId).trim() } : {}),
          ...(next === "REVISAO_MANUAL" ? { reason: String(body.reason).trim() } : {}),
          ...(current.status === "ERRO" && next === "PROCESSANDO" ? { failure_before_send: false, retry_authorized_at: now() } : {})
        };
        await this.ctx.storage.put("record", record);
        return Response.json({ ok: true, status: record.status, record });
      }

      if (body.action === "get") return Response.json({ record: current || null });
      return Response.json({ error: "Ação inválida." }, { status: 400 });
    });
  }
}
