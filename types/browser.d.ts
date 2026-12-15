export declare function copyText(value: string): Promise<true>;
export declare function getStorage(type?: 'local' | 'session'): Storage | null;
export declare function downloadBlob(blob: Blob, filename: string): void;
export declare function getQueryParams(search?: string): URLSearchParams;
