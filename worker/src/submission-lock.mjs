export class SubmissionLock {
  constructor(ctx) { this.ctx = ctx; }

  fetch(request) {
    // Serialize every read/validate/write sequence for this token.
    return this.ctx.blockConcurrencyWhile(async () => {
      if (request.method !== "POST") return Response.json({ error: "Método não permitido." }, { status: 405 });
      let body;
      try { body = await request.json(); } catch { return Response.json({ error: "JSON inválido." }, { status: 400 }); }

      if (body.action === "rateLimit") {
        const nowMs = Date.now();
        const windowMs = 10 * 60 * 1000;
        const maxRequests = 10;
        const prior = await this.ctx.storage.get("rate") || { count: 0, window_started_at: nowMs };
        const active = nowMs - prior.window_started_at < windowMs;
        const rate = active ? prior : { count: 0, window_started_at: nowMs };
        if (rate.count >= maxRequests) {
          return Response.json({ allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((rate.window_started_at + windowMs - nowMs) / 1000)) }, { status: 429 });
        }
        const nextRate = { count: rate.count + 1, window_started_at: rate.window_started_at };
        await this.ctx.storage.put("rate", nextRate);
        return Response.json({ allowed: true, remaining: maxRequests - nextRate.count });
      }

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
        if (current.status === "ENVIO_INICIADO" && next === "ENVIADO" && !String(body.resendMessageId || "").trim()) {
          return Response.json({ error: "Confirmação de envio exige resendMessageId." }, { status: 400 });
        }
        if (next === "REVISAO_MANUAL" && !String(body.reason || "").trim()) {
          return Response.json({ error: "Revisão manual exige motivo." }, { status: 400 });
        }
        const record = {
          ...current,
          status: next,
          updated_at: now(),
          ...(next === "ERRO" ? { failure_before_send: true, reason: String(body.reason || "Falha antes do envio.") } : {}),
          ...(next === "ENVIADO" ? { provider: "resend", resend_message_id: String(body.resendMessageId).trim(), recipient: String(body.recipient || "") } : {}),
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
