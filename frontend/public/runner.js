self.onmessage = async ({ data }) => {
  try {
    const { loadMicroPython } = await import(data.mod);
    const py = await loadMicroPython({
      url: data.wasm,
      stdout: () => {},
      stderr: () => {},
      linebuffer: false,
      heapsize: 2 * 1024 * 1024,
    });
    py.runPython(data.code);
    const results = data.tests.map(([input, expected]) => {
      const arg = JSON.stringify(input);
      py.runPython("_passed = solve(" + arg + ") == " + JSON.stringify(expected));
      return py.globals.get("_passed") === true;
    });
    const pass = results.filter(Boolean).length;
    self.postMessage(
      pass === results.length
        ? "Passed " + pass + " / " + pass
        : "Failed " +
            (results[0] ? "additional checks" : "example") +
            " · " +
            pass +
            " / " +
            results.length +
            " passed",
    );
  } catch (e) {
    self.postMessage("Error · " + String(e).slice(-450));
  }
};
