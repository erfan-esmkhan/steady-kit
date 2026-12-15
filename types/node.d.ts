export declare function fileExists(path: string): Promise<boolean>;
export declare function readJSON<T = unknown>(path: string, options?: { encoding?: string }): Promise<T>;
export declare function writeJSON(path: string, data: unknown, options?: { encoding?: string; spaces?: number; createDirectory?: boolean }): Promise<void>;
export declare function getFileSize(path: string): Promise<number>;
export declare function ensureDirectory(path: string): Promise<string>;
