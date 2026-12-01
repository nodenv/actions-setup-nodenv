import * as core from "@actions/core"
import { installNodenv } from "./installer.js"

function run() {
  return Promise.resolve().then(() =>
    installNodenv(core.getInput("nodenv-version"))
  )
}

const result = run()
result.catch(core.setFailed)

export default result
