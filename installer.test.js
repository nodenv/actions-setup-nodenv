import { jest, describe, it, beforeAll, expect } from "@jest/globals"
import * as io from "@actions/io"
import * as actualCore from "@actions/core"
import process from "node:process"
import path from "node:path"
import { existsSync } from "node:fs"

// automock @actions/core for installer.js and (ESM-only) @actions/tool-cache
jest.unstable_mockModule("@actions/core", () =>
  Object.fromEntries(
    Object.entries(actualCore).map(([k, v]) => [
      k,
      typeof v === "function" ? jest.fn() : v
    ])
  )
)

process.env.RUNNER_TOOL_CACHE = path.join(
  import.meta.dirname,
  "../tmp/runner_tools"
)
process.env.RUNNER_TEMP = path.join(import.meta.dirname, "../tmp/runner_tmpdir")

const { installNodenv } = await import("./installer.js")

describe("installer tests", () => {
  beforeAll(async () => {
    await io.rmRF(process.env.RUNNER_TOOL_CACHE)
    await io.rmRF(process.env.RUNNER_TEMP)
  }, 100000)

  it("Acquires requested version of nodenv", async () => {
    const nodenvDir = await installNodenv("1.3.1")

    expect(existsSync(`${nodenvDir}.complete`)).toBe(true)
    expect(existsSync(path.join(nodenvDir, "bin/nodenv"))).toBe(true)
  }, 100000)

  it("Throws on unreleased version of nodenv", async () => {
    return expect(installNodenv("0.0.0")).rejects.toThrow("404")
  }, 100000)
})
