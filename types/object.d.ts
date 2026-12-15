export type Path = string | readonly (string | number | symbol)[];
export declare function pick<T extends object, K extends keyof T>(object: T, keys: readonly K[]): Pick<T, K>;
export declare function omit<T extends object, K extends keyof T>(object: T, keys: readonly K[]): Omit<T, K>;
export declare function getPath<T = unknown>(object: unknown, path: Path): T | undefined;
export declare function getPath<T = unknown, F = unknown>(object: unknown, path: Path, fallback: F): T | F;
export declare function setPath<T extends object>(object: T, path: Path, value: unknown): T;
export declare function isPlainObject(value: unknown): value is Record<PropertyKey, unknown>;
export declare function deepEqual(a: unknown, b: unknown): boolean;
