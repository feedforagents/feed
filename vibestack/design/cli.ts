#!/usr/bin/env node
// Works on the current directory: ./tokens.json and ./design.md in, ./generated/{tokens,theme}.css out.
import { readFileSync } from "node:fs"
import { writeWhole } from "../run.ts"
import { buildTokenProject, checkTokenProject, loadTokens } from "./project.ts"
import { applyChanges } from "./tokens.ts"

const read = (file: string) => readFileSync(file, "utf8")
const directory = process.cwd()
const [command, ...rest] = process.argv.slice(2)
const usage = "usage: cli.ts build | check | apply <changes.json> [--write]"
const files = rest.filter((word) => !word.startsWith("--"))
const flags = rest.filter((word) => word.startsWith("--"))
const file = files[0]
try {
  if (command === "build" && rest.length === 0) buildTokenProject(directory)
  else if (command === "check" && rest.length === 0) {
    const issues = checkTokenProject(directory)
    if (issues.length) throw new Error(issues.join("\n"))
  } else if (command === "apply" && files.length === 1 && flags.every((flag) => flag === "--write") && flags.length <= 1) {
    const { tokens, diff } = applyChanges(loadTokens(directory), JSON.parse(read(file!)))
    console.log(diff)
    if (rest.includes("--write")) {
      writeWhole("tokens.json", `${JSON.stringify(tokens, null, 2)}\n`)
      buildTokenProject(directory, tokens)
    } else console.log("Not written. Pass --write to apply.")
  } else throw new Error(usage)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
