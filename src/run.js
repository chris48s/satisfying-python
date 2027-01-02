import * as core from "@actions/core";
import resolve from "./lib.js";

export default async function run(actionsCore = core, resolver = resolve) {
  try {
    const manifestPath =
      actionsCore.getInput("manifest-path") || "./pyproject.toml";
    const { min, max } = await resolver(manifestPath);
    actionsCore.setOutput("min", min);
    actionsCore.setOutput("max", max);
  } catch (e) {
    actionsCore.setFailed(e.message);
  }
}
