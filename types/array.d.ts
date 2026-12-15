export type Selector<T, K = unknown> = keyof T | ((item: T, index: number, array: T[]) => K);
export declare function chunk<T>(array: T[], size: number): T[][];
export declare function uniqueBy<T>(array: T[], selector?: Selector<T>): T[];
export declare function groupBy<T>(array: T[], selector: Selector<T>): Record<string, T[]>;
export declare function partition<T>(array: T[], predicate: (item: T, index: number, array: T[]) => unknown): [T[], T[]];
export declare function shuffle<T>(array: T[], random?: () => number): T[];
export declare function compact<T>(array: T[]): Exclude<T, false | 0 | '' | null | undefined>[];
export declare function flatten<T>(array: unknown[], depth?: number): T[];
