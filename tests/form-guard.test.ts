import assert from "node:assert/strict";
import test from "node:test";
import { FORM_GUARD_MESSAGE, FORM_GUARD_SCRIPT, FORMS_READY_FLAG } from "../src/components/forms/form-guard";

// Found by testing on 25 Dec 2026: with the application's scripts blocked, a
// lead form sent itself as a GET and left
// /ae/request-samples?name=Jane+Doe&Phone=%2B971...&email=jane%40cafe.com in
// the address, the history and the logs, and the request went nowhere.

type Node = { className: string; attributes: Record<string, string>; style: Record<string, string>; textContent: string; children: Node[];
  classList: { contains: (name: string) => boolean }; querySelector: (selector: string) => Node | null; appendChild: (child: Node) => void; setAttribute: (name: string, value: string) => void };

function node(className = ""): Node {
  const self: Node = {
    className, attributes: {}, style: {}, textContent: "", children: [],
    classList: { contains: (name) => self.className.split(/\s+/).includes(name) },
    querySelector(selector) {
      const wanted = selector.replace(/^\./, "");
      for (const child of self.children) {
        if (child.className.split(/\s+/).includes(wanted)) return child;
        const deeper = child.querySelector(selector);
        if (deeper) return deeper;
      }
      return null;
    },
    appendChild(child) { self.children.push(child); },
    setAttribute(name, value) { self.attributes[name] = value; },
  };
  return self;
}

function install(ready: boolean) {
  let handler: ((event: unknown) => void) | undefined;
  let capture: unknown;
  const window: Record<string, unknown> = ready ? { [FORMS_READY_FLAG]: true } : {};
  const document = {
    addEventListener(type: string, listener: (event: unknown) => void, options: unknown) { if (type === "submit") { handler = listener; capture = options; } },
    createElement: () => node(),
  };
  new Function("window", "document", FORM_GUARD_SCRIPT)(window, document);
  assert.ok(handler, "the guard listens for submit");
  assert.equal(capture, true, "in the capture phase, before anything on the form");
  return (form: Node) => {
    let prevented = false;
    handler!({ target: form, preventDefault() { prevented = true; } });
    return prevented;
  };
}

test("a lead form is held until the application is ready, and says so", () => {
  const submit = install(false);
  const form = node("t-form js-form-proccess");
  assert.equal(submit(form), true);
  const box = form.querySelector(".js-errorbox-all");
  assert.ok(box);
  assert.equal(box.attributes.role, "alert");
  assert.equal(box.style.display, "block");
  assert.equal(box.querySelector(".js-rule-error-all")?.textContent, FORM_GUARD_MESSAGE);

  assert.equal(submit(form), true, "a second press is held too");
  assert.equal(form.children.length, 1, "and does not add a second message");
});

test("the guard steps aside once the forms are ours, and never touches other forms", () => {
  assert.equal(install(true)(node("t-form js-form-proccess")), false);
  const other = node("site-search");
  assert.equal(install(false)(other), false);
  assert.equal(other.children.length, 0);
});

test("the guard is small and plain enough for the page head", () => {
  assert.ok(FORM_GUARD_SCRIPT.length < 900, `${FORM_GUARD_SCRIPT.length} characters`);
  assert.doesNotMatch(FORM_GUARD_SCRIPT, /=>|\bconst\b|\blet\b|`/, "old browsers run this before anything else");
  assert.doesNotMatch(FORM_GUARD_SCRIPT, /<\/script/i);
});
