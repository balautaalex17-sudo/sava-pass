import { escapeHtml } from "@/lib/escape-html";

/** Render the editable invitation text in the recruitment email layout. */
export function renderInterviewInvitationEmail(body: string) {
  const paragraphs = body.trim().split(/\n\s*\n/).filter(Boolean)
    .map((paragraph) => {
      const content = paragraph.split(/(https?:\/\/[^\s<>"']+)/g)
        .map((part) => {
          const escaped = escapeHtml(part);
          return /^https?:\/\//.test(part)
            ? `<a href="${escaped}" style="color:#0077a9;text-decoration:underline;overflow-wrap:anywhere;word-break:break-word">${escaped}</a>`
            : escaped.replace(/\n/g, "<br>");
        }).join("");
      return `<p style="margin:0 0 18px;color:#334155;font-size:15px;line-height:1.75">${content}</p>`;
    })
    .join("");

  return `<!doctype html>
<html lang="ro">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light only">
    <title>Invitație la interviu · Interact Sf. Sava</title>
  </head>
  <body style="margin:0;padding:0;background:#f1f5f9;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">Ai fost selectat(ă) pentru etapa interviurilor.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#f1f5f9">
      <tr><td align="center" style="padding:32px 14px 40px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px">
          <tr><td style="padding:0 4px 14px">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
              <td style="color:#0f172a;font-size:16px;font-weight:800;letter-spacing:-.02em">SavaPass</td>
              <td align="right" style="color:#475569;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Interact Sf. Sava</td>
            </tr></table>
          </td></tr>
          <tr><td style="overflow:hidden;background:#fff;border:1px solid #dbe4ee;border-radius:18px">
            <div style="height:6px;background:#009fe3;font-size:0;line-height:0">&nbsp;</div>
            <div style="padding:34px 32px 26px">
              <div style="margin-bottom:13px;color:#0077a9;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase">Recrutare · Etapa interviurilor</div>
              <h1 style="margin:0 0 23px;color:#0f172a;font-size:29px;line-height:1.2;letter-spacing:-.035em">Ne vedem la interviu!</h1>
              ${paragraphs}
            </div>
          </td></tr>
          <tr><td align="center" style="padding:20px 12px 0;color:#64748b;font-size:11px;line-height:1.6">SavaPass · Interact Sf. Sava · București</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
