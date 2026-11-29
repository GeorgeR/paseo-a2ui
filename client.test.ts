import { describe, expect, it } from "vitest";
import { isRenderToolName, transformRenderToolCall } from "./client/transform";
import { clampDragOffset, dropIndex } from "./client/list-order";
import { visibleTableRows } from "./shared/data-table";
import { materialise, rebase, withEdit, type LocalData } from "./shared/local-data";

it("uses measured row centers for drag targets in both directions", () => {
  const rows = [{ top: 0, bottom: 44 }, { top: 52, bottom: 112 }, { top: 120, bottom: 226 }];
  expect(dropIndex(rows, 0, 59)).toBe(0);
  expect(dropIndex(rows, 0, 60)).toBe(1);
  expect(dropIndex(rows, 2, -200)).toBe(0);
  expect(dropIndex([rows[0], undefined, rows[2]], 0, 200)).toBe(0);
});

it("keeps the dragged row inside the list even when rows differ in height", () => {
  const rows = [{ top: 0, bottom: 44 }, { top: 52, bottom: 148 }, { top: 156, bottom: 200 }];
  expect(clampDragOffset(rows, 1, 150)).toBe(52);
  expect(clampDragOffset(rows, 1, -150)).toBe(-52);
  expect(clampDragOffset(rows, 1, 20)).toBe(20);
  expect(clampDragOffset([rows[0], undefined], 0, 20)).toBe(0);
});

it("filters visible columns and sorts numeric cells without changing the source order", () => {
  const rows = [
    { name: "Alpha", value: 20 },
    { name: "Beta", value: 3 },
    { name: "Gamma", hidden: "Beta" },
  ];
  const columns = [{ key: "name", label: "Name" }, { key: "value", label: "Value" }];
  expect(visibleTableRows(rows, columns, "BETA", null)).toEqual([rows[1]]);
  expect(visibleTableRows(rows, columns, "", { key: "value", descending: false })).toEqual([rows[1], rows[0], rows[2]]);
  expect(rows.map(({ name }) => name)).toEqual(["Alpha", "Beta", "Gamma"]);
});

describe("local data", () => {
  it("keeps user edits the agent did not touch and drops ones it did", () => {
    let local: LocalData = { base: { form: { name: "", email: "" }, total: 1 }, edits: {} };
    local = withEdit(local, "/form/name", "Ada");
    local = withEdit(local, "/form/email", "ada@x.io");
    expect(materialise(local)).toEqual({ form: { name: "Ada", email: "ada@x.io" }, total: 1 });

    const next = rebase(local, { form: { name: "", email: "agent@x.io" }, total: 2 });
    expect(materialise(next)).toEqual({ form: { name: "Ada", email: "agent@x.io" }, total: 2 });
  });

  it("lets a parent edit supersede nested edits", () => {
    let local: LocalData = { base: {}, edits: {} };
    local = withEdit(local, "/a/b", 1);
    local = withEdit(local, "/a", { c: 2 });
    expect(materialise(local)).toEqual({ a: { c: 2 } });
  });
});

describe("render tool call transform", () => {
  it("matches provider-specific tool names", () => {
    expect(isRenderToolName("a2ui_render")).toBe(true);
    expect(isRenderToolName("mcp__paseo__a2ui_render")).toBe(true);
    expect(isRenderToolName("not_a2ui_renderer")).toBe(false);
  });

  it("shows a placeholder while running, hides on success, keeps failures", () => {
    expect(transformRenderToolCall({ name: "a2ui_render", status: "running", error: null })?.items[0]).toMatchObject({
      kind: "a2ui-pending",
    });
    expect(transformRenderToolCall({ name: "a2ui_render", status: "completed", error: null })).toEqual({ items: [] });
    expect(transformRenderToolCall({ name: "a2ui_render", status: "failed", error: "x" })).toBeUndefined();
    expect(transformRenderToolCall({ name: "shell", status: "completed", error: null })).toBeUndefined();
  });
});
