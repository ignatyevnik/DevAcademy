/// <reference lib="webworker" />
import { createCompiler } from '@live-codes/clang-wasm';

type Compiler = Awaited<ReturnType<typeof createCompiler>>;

interface RunRequest {
  type: 'run';
  id: number;
  code: string;
  baseUrl: string;
  timeoutMs?: number;
}

let compilerPromise: Promise<Compiler> | null = null;
let compilerBaseUrl = '';

function getCompiler(baseUrl: string): Promise<Compiler> {
  if (!compilerPromise || compilerBaseUrl !== baseUrl) {
    compilerBaseUrl = baseUrl;
    const promise = createCompiler('c', {
      baseUrl,
      std: 'gnu17',
      onProgress: (loaded: number, total: number) => {
        self.postMessage({ type: 'progress', loaded, total });
      },
    });
    compilerPromise = promise;
  }
  return compilerPromise;
}

self.onmessage = async (event: MessageEvent<RunRequest>) => {
  const req = event.data;
  if (req.type !== 'run') return;

  try {
    const compiler = await getCompiler(req.baseUrl);
    const result = await compiler.run(req.code);
    self.postMessage({
      type: 'result',
      id: req.id,
      stdout: result.stdout,
      stderr: result.stderr,
      errors: result.errors,
      exitCode: result.exitCode ?? -1,
      compileMs: result.compileMs,
      runMs: result.runMs,
    });
  } catch (error) {
    compilerPromise = null;
    self.postMessage({
      type: 'result',
      id: req.id,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
