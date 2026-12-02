declare global {
    namespace NodeJS {
        interface ProcessEnv {
            PORT: string;
            DB_HOST: string;
            DB_PORT: string;
            DB_DATABASE: string;
            DB_USER: string;
            DB_PASSWORD: string;
            DB_CONNECTION_LIMIT: string;
        }
    }

    /**
     * Allow a function to be awaited, even if its not explicitly asynchronous.
     *
     * @template T Return type of the function
     */
    type SyncOrAsync<T> = T | Promise<T>;
}

export { };
