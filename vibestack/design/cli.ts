#!/usr/bin/env node
// Works on the current directory: ./tokens.json and ./design.md in, ./generated/{tokens,theme}.css out.
import { readFileSync } from "node:fs"
import { writeWhole } from "../run.ts"
import { buildTokenProject, checkTokenProject, loadTokens } from "./project.ts"
import { applyChanges } from "./tokens.ts"

const read = (file: string) => readFileSync(file, "utf8")
const directory = process.cwd()
const [command, ...rest] = process.argv.slice(2)
const file = command === "apply" && rest[0] && !rest[0].startsWith("--") ? rest[0] : undefined
const wellFormed = command === "build" || command === "check" ? rest.length === 0
  : file !== undefined && (rest.length === 1 || (rest.length === 2 && rest[1] === "--write"))
try {
  if (command === "build" && wellFormed) buildTokenProject(directory)
  else if (command === "check" && wellFormed) {
    const issues = checkTokenProject(directory)
    if (issues.length) throw new Error(issues.join("\n"))
  } else if (command === "apply" && file && wellFormed) {
    const { tokens, diff } = applyChanges(loadTokens(directory), JSON.parse(read(file)))
    console.log(diff)
    if (rest.includes("--write")) {
      writeWhole("tokens.json", `${JSON.stringify(tokens, null, 2)}\n`)
      buildTokenProject(directory, tokens)
    } else console.log("Not written. Pass --write to apply.")
  } else throw new Error("usage: cli.ts build | check | apply <changes.json> [--write]")
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
