import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import type { ApplicationFormEvaluation } from "../app/(dashboard)/board/inscrieri/FormResultsWorkspace";

// Execute the real page and existing pagination helper with an explicit import
// allowlist. These tests cannot load credentials or a real database client.
function loadSource<T>(path: string, imports: Record<string, unknown>): T {
  const filename = resolve(process.cwd(), path);
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  });
  const exports = {};
  runInNewContext(outputText, {
    exports,
    require(name: string) {
      assert.ok(Object.hasOwn(imports, name), `Unexpected import: ${name}`);
      return imports[name];
    },
  }, { filename });
  return exports as T;
}

type Row = Record<string, unknown>;
type Element = { type: unknown; props: Record<string, unknown> };
const Workspace = Symbol("FormResultsWorkspace");
const makeElement = (type: unknown, props: Record<string, unknown>): Element => ({ type, props });

function evaluationFixture(count: number): Row[] {
  return Array.from({ length: count }, (_, index) => {
    const isCristian = index < 76 || (index >= 1000 && index < 1020);
    const isSabin = (index >= 76 && index < 93) || (index >= 1020 && index < 1025);
    const application = isCristian
      ? index < 76 ? index : index - 1000 + 76
      : isSabin ? index < 93 ? index - 76 : index - 1020 + 17 : index % 112;
    return {
      id: String(index).padStart(8, "0"),
      application_id: `application-${application}`,
      reviewer_id: isCristian ? "cristian" : isSabin ? "sabin" : `reviewer-${index}`,
      rating: "green",
      comment: "",
      base_score: 5,
      question_scores: {},
      updated_at: "2026-09-30T06:00:00Z",
    };
  });
}

function setup(rows: Row[], options: { reviewer?: string; failingPage?: number } = {}) {
  const pages: Array<{ from: number; to: number; order: string[] }> = [];
  const tables: Record<string, Row[]> = {
    recruitment_forms: [{ id: "form", campaign_id: "campaign", status: "active", version: 2 }],
    recruitment_fields: [],
    membership_applications: Array.from({ length: 112 }, (_, index) => ({
      id: `application-${index}`, form_id: "form", full_name: `Candidate ${index}`,
      email: `candidate-${index}@example.com`, phone: "", grade: "IX",
      answers: {}, source_payload: {}, status: "submitted", is_complete: true,
      completion_percentage: 100, missing_required_fields: [], reviewer_id: null,
      profiles: null, updated_at: "2026-09-30T06:00:00Z", source: "web",
    })),
    profiles: [...new Set(rows.map((row) => row.reviewer_id))].map((id) => ({
      id, full_name: id,
    })),
    interviews: [],
    notifications: [],
  };
  const pageError = new Error("Evaluation page failed");

  function from(table: string, authenticated: boolean) {
    if (table === "application_evaluations") {
      assert.ok(authenticated, "Evaluations must use the authenticated client");
    }
    const predicates: Array<(row: Row) => boolean> = [];
    const order: string[] = [];
    let range: [number, number] | undefined;
    let single = false;
    let limit: number | undefined;
    const query = {
      select() { return query; },
      eq(key: string, value: unknown) { predicates.push((row) => row[key] === value); return query; },
      neq(key: string, value: unknown) { predicates.push((row) => row[key] !== value); return query; },
      in(key: string, values: unknown[]) { predicates.push((row) => values.includes(row[key])); return query; },
      order(key: string) { order.push(key); return query; },
      limit(size: number) { limit = size; return query; },
      range(start: number, end: number) { range = [start, end]; return query; },
      maybeSingle() { single = true; return query; },
      then(resolveResult: (result: { data: Row[] | Row | null; error: Error | null }) => unknown) {
        let data = table === "application_evaluations"
          ? rows.filter((row) => !options.reviewer || row.reviewer_id === options.reviewer)
          : tables[table];
        assert.ok(data, `Unexpected table: ${table}`);
        data = data.filter((row) => predicates.every((predicate) => predicate(row)));
        if (table === "application_evaluations") {
          if (range) {
            pages.push({ from: range[0], to: range[1], order: [...order] });
            if (options.failingPage === range[0]) {
              return resolveResult({ data: null, error: pageError });
            }
            data = data.slice(range[0], range[1] + 1);
          } else {
            // Match the response cap that caused the production incident.
            data = data.slice(0, 1000);
          }
        }
        if (limit !== undefined) data = data.slice(0, limit);
        return resolveResult({ data: single ? data[0] ?? null : data, error: null });
      },
    };
    return query;
  }

  const pagination = loadSource<typeof import("../lib/dashboard/attendance-data")>(
    "lib/dashboard/attendance-data.ts", {
      "server-only": {},
      "@/lib/supabase/admin": {},
      "./attendance": {},
    },
  );
  const page = loadSource<typeof import("../app/(dashboard)/board/interviuri/FormResponsesView")>(
    "app/(dashboard)/board/interviuri/FormResponsesView.tsx", {
      "react/jsx-runtime": { jsx: makeElement, jsxs: makeElement },
      "@/components/dashboard/RecruitmentImport": {},
      "@/components/dashboard/SignupsTable": {},
      "@/lib/supabase/admin": { supabaseAdmin: { from: (table: string) => from(table, false) } },
      "@/lib/dashboard/recruitment": { applicationDisplayAnswers: () => ({}) },
      "@/lib/dashboard/attendance-data": pagination,
      "@/lib/supabase/server": { createClient: async () => ({ from: (table: string) => from(table, true) }) },
      "../inscrieri/FormResultsWorkspace": { FormResultsWorkspace: Workspace },
    },
  );
  return {
    pages, pageError,
    render: () => page.FormResponsesView({
      viewerId: options.reviewer ?? "cristian", viewerName: "Reviewer fixture",
      isBoardView: !options.reviewer, canManage: false, canSendToInterview: false,
      canImport: false, canEvaluate: true,
    }),
  };
}

function workspaceEvaluations(element: unknown): ApplicationFormEvaluation[] {
  if (Array.isArray(element)) {
    for (const child of element) {
      const result = workspaceEvaluations(child);
      if (result.length) return result;
    }
  } else if (element && typeof element === "object" && "props" in element) {
    const node = element as Element;
    if (node.type === Workspace) return node.props.evaluations as ApplicationFormEvaluation[];
    return workspaceEvaluations(node.props.children);
  }
  return [];
}

test("Board receives all 1097 evaluations, including the missing Cristian and Sabin scores", async () => {
  const fixture = setup(evaluationFixture(1097));
  const evaluations = workspaceEvaluations(await fixture.render());
  assert.equal(evaluations.length, 1097);
  assert.equal(new Set(evaluations.map((row) => `${row.applicationId}:${row.reviewerId}`)).size, 1097);
  assert.equal(evaluations.filter((row) => row.reviewerId === "cristian").length, 96);
  assert.equal(evaluations.filter((row) => row.reviewerId === "sabin").length, 22);
  assert.deepEqual(fixture.pages, [
    { from: 0, to: 499, order: ["id"] },
    { from: 500, to: 999, order: ["id"] },
    { from: 1000, to: 1499, order: ["id"] },
  ]);
});

test("pagination retains the authenticated reviewer's private rows", async () => {
  const fixture = setup(evaluationFixture(1097), { reviewer: "sabin" });
  const evaluations = workspaceEvaluations(await fixture.render());
  assert.equal(evaluations.length, 22);
  assert.ok(evaluations.every((row) => row.reviewerId === "sabin"));
  assert.equal(fixture.pages.length, 1);
});

test("a failed later page rejects the screen instead of showing incomplete scores", async () => {
  const fixture = setup(evaluationFixture(1097), { failingPage: 500 });
  await assert.rejects(fixture.render, (error) => error === fixture.pageError);
  assert.equal(fixture.pages.length, 2);
});

test("an exact page boundary reads the final empty page and stops", async () => {
  const fixture = setup(evaluationFixture(1000));
  assert.equal(workspaceEvaluations(await fixture.render()).length, 1000);
  assert.equal(fixture.pages.length, 3);
});

test("an empty evaluation set remains empty", async () => {
  const fixture = setup([]);
  assert.equal(workspaceEvaluations(await fixture.render()).length, 0);
  assert.equal(fixture.pages.length, 1);
});
