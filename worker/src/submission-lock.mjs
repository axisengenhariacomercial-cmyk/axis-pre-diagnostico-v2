export class SubmissionLock {
  constructor(ctx) {
    this.ctx = ctx;
  }

  fetch(request) {
    // Durable Objects can otherwise interleave requests across awaited storage calls.
    // Keep each state transition inside the platform's input gate.
    return this.ctx.blockConcurrencyWhile(async () => {
    if (request.method !== "POST") return Response.json({ error: "Método não permitido." }, { status: 405 });
    let body;
    try { body = await request.json(); } catch { return Response.json({ error: "JSON inválido." }, { status: 400 }); }
    const action = body.action;
    if (action === "claim") {
      const current = await this.ctx.storage.get("record");
      if (current) return Response.json({ acquired: false, status: current.status });
      const now = new Date().toISOString();
      await this.ctx.storage.put("record", { status: "REGISTRO_EM_ANDAMENTO", created_at: now, updated_at: now });
      return Response.json({ acquired: true, status: "REGISTRO_EM_ANDAMENTO" });
    }
    if (action === "complete") {
      const current = await this.ctx.storage.get("record");
      if (!current || current.status !== "REGISTRO_EM_ANDAMENTO") {
        return Response.json({ error: "Estado não permite conclusão." }, { status: 409 });
      }
      await this.ctx.storage.put("record", { ...current, status: "REGISTRADO", updated_at: new Date().toISOString() });
      return Response.json({ ok: true, status: "REGISTRADO" });
    }
    if (action === "review") {
      const current = await this.ctx.storage.get("record");
      if (!current || current.status !== "REGISTRO_EM_ANDAMENTO") {
        return Response.json({ error: "Estado não permite revisão." }, { status: 409 });
      }
      await this.ctx.storage.put("record", { ...current, status: "REVISAO_MANUAL", updated_at: new Date().toISOString(), reason: String(body.reason || "Falha durante registro; resultado externo incerto.") });
      return Response.json({ ok: true, status: "REVISAO_MANUAL" });
    }
    if (action === "get") {
      return Response.json({ record: (await this.ctx.storage.get("record")) || null });
    }
    return Response.json({ error: "Ação inválida." }, { status: 400 });
    });
  }
}
