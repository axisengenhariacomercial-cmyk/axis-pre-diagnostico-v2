"use strict";

const fs = require("node:fs");

const DEFAULTS = Object.freeze({
  from: "AXIS Engenharia Comercial <diagnostico@axisengenhariacomercial.com.br>",
  copyTo: "axisengenhariacomercial@gmail.com",
  replyTo: "axisengenhariacomercial@gmail.com",
  whatsappUrl: "https://wa.me/5521989831710"
});

function required(value, name) {
  const text = String(value || "").trim();
  if (!text) throw new Error(name + " é obrigatório.");
  return text;
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function buildEmail({ recipient, companyName, whatsappUrl = DEFAULTS.whatsappUrl }) {
  const to = required(recipient, "E-mail do destinatário");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error("E-mail do destinatário inválido.");
  const company = String(companyName || "sua empresa").trim() || "sua empresa";
  const safeCompany = escapeHtml(company);
  const safeWhatsapp = required(whatsappUrl, "Link do WhatsApp");
  if (!/^https:\/\/wa\.me\//.test(safeWhatsapp)) throw new Error("Link do WhatsApp inválido.");
  const subject = "Seu Pré-Diagnóstico de Engenharia Comercial | AXIS";
  const text = [
    "Olá,",
    "",
    "Conforme solicitado, encaminhamos em anexo o Pré-Diagnóstico de Engenharia Comercial da " + company + ".",
    "",
    "O documento apresenta uma leitura inicial dos pontos identificados a partir das informações compartilhadas. Ele não substitui uma auditoria comercial aprofundada.",
    "",
    "Se desejar conversar sobre os resultados e próximos passos, fale diretamente conosco pelo WhatsApp: " + safeWhatsapp,
    "",
    "Atenciosamente,",
    "AXIS Engenharia Comercial"
  ].join("\n");
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:32px;background:#f5f3ee;font-family:Arial,sans-serif;color:#121212"><div style="max-width:640px;margin:0 auto;background:#fff;padding:36px;border-top:5px solid #C5A059"><p style="color:#0E233D;font-weight:bold;letter-spacing:2px">AXIS ENGENHARIA COMERCIAL</p><h2 style="color:#0E233D">Seu Pré-Diagnóstico</h2><p>Olá,</p><p>Conforme solicitado, encaminhamos em anexo o Pré-Diagnóstico de Engenharia Comercial da <strong>${safeCompany}</strong>.</p><p>O documento apresenta uma leitura inicial dos pontos identificados a partir das informações compartilhadas. Ele não substitui uma auditoria comercial aprofundada.</p><p style="margin:28px 0"><a href="${escapeHtml(safeWhatsapp)}" style="display:inline-block;padding:14px 22px;background:#0E233D;color:#fff;text-decoration:none">Conversar com a AXIS pelo WhatsApp</a></p><p>Atenciosamente,<br><strong>AXIS Engenharia Comercial</strong></p></div></body></html>`;
  return { to, subject, text, html };
}

function createResendEmailClient(options = {}) {
  const apiKey = options.apiKey || process.env.RESEND_API_KEY;
  const fetchImpl = options.fetch || globalThis.fetch;
  if (!apiKey) throw new Error("RESEND_API_KEY não configurada.");
  if (typeof fetchImpl !== "function") throw new Error("Recurso fetch indisponível.");
  const from = options.from || process.env.RESEND_FROM_EMAIL || DEFAULTS.from;
  const copyTo = options.copyTo || process.env.RESEND_COPY_EMAIL || DEFAULTS.copyTo;
  const replyTo = options.replyTo || process.env.REPLY_TO_EMAIL || DEFAULTS.replyTo;
  const whatsappUrl = options.whatsappUrl || process.env.WHATSAPP_URL || DEFAULTS.whatsappUrl;

  async function sendReport({ recipient, companyName, pdfPath, filename }) {
    const email = buildEmail({ recipient, companyName, whatsappUrl });
    const filePath = required(pdfPath, "Caminho do PDF");
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size < 8 || stat.size > 20 * 1024 * 1024) {
      throw new Error("PDF ausente, inválido ou acima do limite operacional de 20 MB.");
    }
    const buffer = fs.readFileSync(filePath);
    if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") throw new Error("O anexo não possui assinatura PDF válida.");
    const attachmentName = String(filename || "Pre-Diagnostico-AXIS.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
    const payload = {
      from,
      to: [email.to],
      cc: [copyTo],
      reply_to: replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html,
      attachments: [{ filename: attachmentName, content: buffer.toString("base64") }]
    };
    const response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error("Resend recusou o envio (" + response.status + "): " + detail.slice(0, 300));
    }
    const data = await response.json();
    if (!data || typeof data.id !== "string" || !data.id.trim()) {
      throw new Error("Resend não confirmou um identificador de envio.");
    }
    return { id: data.id, recipient: email.to, attachment: attachmentName };
  }

  return { sendReport };
}

module.exports = { createResendEmailClient, buildEmail, escapeHtml, DEFAULTS };
