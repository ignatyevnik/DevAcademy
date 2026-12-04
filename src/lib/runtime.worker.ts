/// <reference lib="webworker" />
import { executeConsole, executeRuntime, formatRuntimeValue, type RuntimeTest } from './runtime-runner';

interface WorkerRequest {
  id: string;
  mode?: 'tests' | 'console';
  language: 'javascript' | 'typescript';
  code: string;
  functionName?: string;
  tests?: RuntimeTest[];
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, mode = 'tests', language, code, functionName, tests = [] } = event.data;

  let stdout = '';
  const write = (...args: unknown[]) => {
    stdout += args.map(formatRuntimeValue).join(' ') + '\n';
  };

  // Песочница без сети: код может быть недоверенным.
  const originalFetch = self.fetch;
  const originalXhr = (self as unknown as { XMLHttpRequest?: unknown }).XMLHttpRequest;
  const originalWs = (self as unknown as { WebSocket?: unknown }).WebSocket;
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;

  console.log = write;
  console.warn = write;
  console.error = write;
  self.fetch = (() => Promise.reject(new Error('Сеть недоступна в песочнице'))) as typeof fetch;
  (self as unknown as { XMLHttpRequest?: unknown }).XMLHttpRequest = class {
    constructor() {
      throw new Error('Сеть недоступна в песочнице');
    }
  };
  (self as unknown as { WebSocket?: unknown }).WebSocket = class {
    constructor() {
      throw new Error('Сеть недоступна в песочнице');
    }
  };

  try {
    const execution =
      mode === 'console'
        ? await executeConsole({ language, code })
        : await executeRuntime({ language, code, functionName, tests });
    postMessage({ id, result: { ...execution, stdout: stdout.trimEnd() } });
  } finally {
    console.log = originalLog;
    console.warn = originalWarn;
    console.error = originalError;
    self.fetch = originalFetch;
    (self as unknown as { XMLHttpRequest?: unknown }).XMLHttpRequest = originalXhr;
    (self as unknown as { WebSocket?: unknown }).WebSocket = originalWs;
  }
};

export {};
