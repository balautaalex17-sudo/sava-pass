import assert from "node:assert/strict";
import test from "node:test";

import { renderInterviewInvitationEmail } from "../lib/interview-invitation-email";

test("interview invitation escapes candidate text without outdated scheduling instructions", () => {
  const html = renderInterviewInvitationEmail("Salut, <Ana>!\n\nAi fost selectat(ă) pentru interviu.");
  assert.match(html, /Ne vedem la interviu!/);
  assert.doesNotMatch(html, /Vei primi separat|Verifică-ți emailul în zilele următoare/);
  assert.match(html, /Salut, &lt;Ana&gt;!/);
  assert.doesNotMatch(html, /<Ana>/);
});

test("interview invitation makes the scheduling spreadsheet clickable", () => {
  const url = "https://docs.google.com/spreadsheets/d/1FqbeEX_btNt1kiUHBUEhN0hdxW5iJGg-249RMpG8JGo/edit?usp=sharing";
  const html = renderInterviewInvitationEmail(`Bună!\n\nAlege mai întâi un interval de joi sau vineri.\n\n${url}`);
  assert.ok(html.includes(`href="${url}"`));
  assert.ok(html.includes(`>${url}</a>`));
  assert.match(html, /Alege mai întâi un interval de joi sau vineri\./);
});

test("interview invitation escapes link attributes and does not turn unsafe schemes into links", () => {
  const html = renderInterviewInvitationEmail('https://example.com/?a=1&b=2" onclick="alert(1)\n\njavascript:alert(1)\n\n<img src=x onerror=alert(1)>');
  assert.ok(html.includes('href="https://example.com/?a=1&amp;b=2"'));
  assert.doesNotMatch(html, /href="javascript:| onclick="|<img/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
});
