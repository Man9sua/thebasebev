// Transactional email through Zoho CPaaS, formerly ZeptoMail (domain thebasebev.com, verified Dec 2026).
// From orders@, replies go to sales@ so a customer's answer reaches the team.

export type MailConfig = { token: string; from?: string; replyTo?: string };

export async function sendMail(config: MailConfig, to: string, subject: string, text: string, html: string) {
  if (!config.token) throw new Error("MAIL_NOT_CONFIGURED");
  const response = await fetch("https://cpaas.zoho.com/v1.1/email", {
    method: "POST",
    signal: AbortSignal.timeout(8_000),
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: config.token.startsWith("Zoho-enczapikey ") ? config.token : `Zoho-enczapikey ${config.token}` },
    body: JSON.stringify({
      from: { address: config.from ?? "orders@thebasebev.com", name: "The Base" },
      reply_to: [{ address: config.replyTo ?? "sales@thebasebev.com", name: "The Base" }],
      to: [{ email_address: { address: to } }],
      subject, textbody: text, htmlbody: html,
    }),
  });
  if (!response.ok) throw new Error(`MAIL_HTTP_${response.status}`);
}

const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function codeEmail(code: string) {
  const subject = `${code} is your The Base sign-in code`;
  const text = `Your sign-in code: ${code}\n\nIt works for 10 minutes. If you did not ask for it, ignore this email.\n\nThe Base\nthebasebev.com`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0e0e0e">
<p>Your sign-in code:</p>
<p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:8px 0">${escape(code)}</p>
<p>It works for 10 minutes. If you did not ask for it, ignore this email.</p>
<p style="color:#4b4340">The Base<br><a href="https://thebasebev.com" style="color:#4b4340">thebasebev.com</a></p></div>`;
  return { subject, text, html };
}
