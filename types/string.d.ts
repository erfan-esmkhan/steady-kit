export interface SlugifyOptions { separator?: string; lowercase?: boolean }
export interface TruncateOptions { omission?: string; separator?: string }
export declare function slugify(value: string, options?: SlugifyOptions): string;
export declare function truncate(value: string, maxLength: number, options?: TruncateOptions): string;
export declare function capitalize(value: string): string;
export declare function toCamelCase(value: string): string;
export declare function toKebabCase(value: string): string;
export declare function normalizeWhitespace(value: string): string;
export declare function escapeHTML(value: string): string;
