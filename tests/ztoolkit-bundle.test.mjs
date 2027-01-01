import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");

test("initializing built bundle does not register zotero://plugin or zotero://ztoolkit-debug", () => {
  const extensions = {};
  const prevZotero = globalThis.Zotero;
  const prevServices = globalThis.Services;
  const prevEnv = globalThis.__env__;

  globalThis.__env__ = "production";
  globalThis.Zotero = {
    Item: { prototype: {} },
    ItemTreeView: { prototype: {} },
    Utilities: { randomString: () => "rand" },
    Prefs: { get: () => undefined, set: () => {} },
    getMainWindow: () => ({
      document: {
        createElement: () => ({ style: {}, addEventListener: () => {} }),
        createElementNS: () => ({ style: {}, addEventListener: () => {} }),
        documentElement: { appendChild: () => {} },
      },
      addEventListener: () => {},
    }),
    getMainWindows: () => [],
    logError: () => {},
  };
  globalThis.Services = {
    io: {
      getProtocolHandler: () => ({
        wrappedJSObject: { _extensions: extensions },
      }),
    },
  };

  try {
    const bundle = readFileSync(
      resolve(root, ".scaffold/build/addon/content/scripts/hjfyarxiv.js"),
      "utf8",
    );
    const fn = new Function("_globalThis", bundle);
    fn(globalThis);
    assert.equal(extensions["zotero://plugin"], undefined);
    assert.equal(extensions["zotero://ztoolkit-debug"], undefined);
    assert.equal(globalThis.Zotero._toolkitGlobal, undefined);
  } finally {
    globalThis.Zotero = prevZotero;
    globalThis.Services = prevServices;
    globalThis.__env__ = prevEnv;
  }
});
