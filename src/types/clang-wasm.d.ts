declare module '@live-codes/clang-wasm' {
  export interface CompilerRunResult {
    stdout: string;
    stderr: string;
    output: string;
    errors: string[];
    exitCode: number | null;
    compileMs: number;
    runMs: number | null;
  }

  export interface CompilerOptions {
    baseUrl?: string | URL;
    std?: string | null;
    compileArgs?: string[];
    args?: string[];
    fileName?: string;
    onProgress?: (loaded: number, total: number) => void;
  }

  export interface Compiler {
    run(
      code: string,
      input?: string | Uint8Array,
      options?: Partial<CompilerOptions>,
    ): Promise<CompilerRunResult>;
    dispose(): void;
  }

  export function createCompiler(
    language: 'c' | 'cpp' | 'c++' | 'cc' | 'cxx' | 'objc' | 'objcpp',
    options?: CompilerOptions,
  ): Promise<Compiler>;

  export function standardsFor(language: string): string[];
}
