export interface ApiResponse<T> {
    isError: boolean;
    message?: string;
    object?: T;
    error?: unknown;
}
export {}