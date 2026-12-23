// The worker that fails is one this worker starts.
new Worker("./unparsable.js", { type: "module" })
