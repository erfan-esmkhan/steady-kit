export declare function isEmail(value: unknown): value is string;
export declare function isURL(value: unknown, options?: { protocols?: string[]; requireTld?: boolean }): value is string;
export declare function isNumeric(value: unknown): boolean;
export declare function isEmpty(value: unknown): boolean;
export declare function isValidJSON(value: unknown): value is string;
