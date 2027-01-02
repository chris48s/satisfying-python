import assert from "assert";
import run from "./run.js";

function createFakeCore(inputs = {}) {
  const outputs = {};
  const failures = [];
  return {
    outputs,
    failures,
    getInput(name) {
      return inputs[name] ?? "";
    },
    setOutput(name, value) {
      outputs[name] = value;
    },
    setFailed(message) {
      failures.push(message);
    },
  };
}

describe("action runner", function () {
  it("resolves versions from the configured manifest-path input", async function () {
    const fakeCore = createFakeCore({
      "manifest-path": "./testdata/pep621.toml",
    });
    await run(fakeCore);
    assert.deepEqual(fakeCore.outputs, { min: "3.7", max: "3.8" });
    assert.deepEqual(fakeCore.failures, []);
  });

  it("defaults to ./pyproject.toml when manifest-path input is empty", async function () {
    const fakeCore = createFakeCore();
    const received = [];
    await run(fakeCore, async (filename) => {
      received.push(filename);
      return { min: "3.9", max: "3.10" };
    });
    assert.deepEqual(received, ["./pyproject.toml"]);
    assert.deepEqual(fakeCore.outputs, { min: "3.9", max: "3.10" });
    assert.deepEqual(fakeCore.failures, []);
  });

  it("marks the action as failed when resolution throws", async function () {
    const fakeCore = createFakeCore({
      "manifest-path": "./testdata/invalid.toml",
    });
    await run(fakeCore);
    assert.deepEqual(fakeCore.outputs, {});
    assert.deepEqual(fakeCore.failures, [
      "Could not find either 'project.requires-python' or 'tool.poetry.dependencies.python' in pyproject.toml",
    ]);
  });
});
