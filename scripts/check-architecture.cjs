const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const ts = require("../frontend/node_modules/typescript");

function violation(file, specifier) {
  const target = specifier.startsWith(".")
    ? path.posix.join(path.posix.dirname(file), specifier)
    : specifier;
  if (
    file.includes("/domain/") &&
    /(^react(?:-native)?($|\/)|^expo(?:-|$)|^axios|^@tanstack|\b(data|app|presentation|infrastructure|core)\/)/.test(
      target,
    )
  )
    return "domain depends on an adapter";
  if (
    file.startsWith("frontend/src/core/") &&
    /(^|\/)(features|app)\//.test(target)
  )
    return "core imports application code";
  const source = file.match(/\/modules\/([^/]+)\//)?.[1];
  const destination = target.match(/\/modules\/([^/]+)\/repository\b/)?.[1];
  if (source && destination && source !== destination)
    return "cross-module repository";
  if (
    /\/controller\.ts$/.test(file) &&
    (/\/repository\b/.test(target) || target === "@prisma/client")
  )
    return "controller bypasses service";
  return null;
}

function scan(file, text) {
  const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  const errors = [];
  function visit(node) {
    let specifier;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      specifier = node.moduleSpecifier;
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === "require"))
    )
      specifier = node.arguments[0];
    if (specifier && ts.isStringLiteral(specifier)) {
      const error = violation(file, specifier.text);
      if (error)
        errors.push(file + " -> " + specifier.text + " (" + error + ")");
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return errors;
}

const domain = "frontend/src/features/sample/domain/model.ts";
assert.equal(scan(domain, 'export * from "../data/client";').length, 1);
assert.equal(scan(domain, 'import("expo-network");').length, 1);
assert.equal(scan(domain, 'import type {Item} from "./item";').length, 0);
assert.equal(
  scan("backend/src/modules/chat/service.ts", 'require("../auth/repository");')
    .length,
  1,
);
assert.equal(
  scan(
    "backend/src/modules/auth/controller.ts",
    'import {db} from "./repository";',
  ).length,
  1,
);

let count = 0;
const errors = [];
for (const root of ["backend/src", "frontend/src"]) {
  for (const relative of fs.readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(relative)) continue;
    const file = root + "/" + relative.replaceAll("\\", "/");
    count++;
    errors.push(...scan(file, fs.readFileSync(file, "utf8")));
  }
}
assert.deepEqual(errors, []);
console.log("Architecture checked:", count, "source files and 5 rule fixtures");
