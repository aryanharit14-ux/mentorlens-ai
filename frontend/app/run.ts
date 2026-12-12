// An opaque-origin frame creates a fresh network-restricted worker for each run.
// Code and test values travel by structured clone, never as HTML.
const frameSource = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:">
<script>
onmessage=({data,ports})=>{
 const url=(bytes,type)=>URL.createObjectURL(new Blob([bytes],{type}))
 const worker=new Worker(url(data.worker,'text/javascript'),{type:'classic'})
 const finish=msg=>{worker.terminate();ports[0].postMessage(msg)}
 worker.onerror=e=>finish('Runtime unavailable '+e.message)
 worker.onmessage=e=>finish(e.data)
 setTimeout(()=>finish('Time limit exceeded'),2000)
 worker.postMessage({...data,mod:url(data.mod,'text/javascript'),wasm:url(data.wasm,'application/wasm')})
}
</script>`;
let assets: ArrayBuffer[] | undefined;
async function loadAssets() {
  if (assets) return assets;
  assets = await Promise.all(
    ["runner.js", "runtime/micropython.mjs", "runtime/micropython.wasm"].map(
      async (path) => {
        const res = await fetch("/" + path, {
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) throw Error("Runtime unavailable");
        return res.arrayBuffer();
      },
    ),
  );
  return assets;
}
export async function execute(code: string, tests: unknown[]): Promise<string> {
  if (code.length > 12000) return "Source exceeds 12,000 characters";
  const [worker, mod, wasm] = await loadAssets();
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.sandbox.add("allow-scripts");
    frame.hidden = true;
    const channel = new MessageChannel();
    const finish = (text: string) => {
      clearTimeout(timer);
      frame.remove();
      channel.port1.close();
      resolve(text);
    };
    const timer = setTimeout(() => finish("Time limit exceeded"), 3500);
    channel.port1.onmessage = (e) =>
      finish(
        typeof e.data === "string" ? e.data.slice(0, 1000) : "Invalid output",
      );
    frame.onload = () =>
      frame.contentWindow?.postMessage(
        { code, tests, worker, mod, wasm },
        "*",
        [channel.port2],
      );
    frame.srcdoc = frameSource;
    document.body.append(frame);
  });
}
