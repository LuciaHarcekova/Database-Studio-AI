export class ApiError extends Error {
    public readonly status: number;

    constructor(status: number, message: string) {
        super(message);

        this.status = status;
        this.name = "ApiError";
    }
}

export class HttpClient {
    private readonly baseUrl: string;

    constructor(baseUrl: string = "") {
        this.baseUrl = baseUrl;
    }

    private async request(
        method: string,
        path: string,
        body?: unknown
    ): Promise<unknown> {
        const headers: Record<string, string> = {
            Accept: "application/json"
        };

        if (body !== undefined) {
            headers["Content-Type"] = "application/json";
        }

        const response = await fetch(
            `${this.baseUrl}${path}`,
            {
                method,
                headers,
                ...(body !== undefined
                    ? { body: JSON.stringify(body) }
                    : {})
            }
        );

        if (!response.ok) {
            throw new ApiError(
                response.status,
                `Request failed (${response.status})`
            );
        }

        if (response.status === 204) {
            return undefined;
        }

        return response.json();
    }

    public get(path: string): Promise<unknown> {
        return this.request("GET", path);
    }

    public post(
        path: string,
        body: unknown
    ): Promise<unknown> {
        return this.request("POST", path, body);
    }

    public patch(
        path: string,
        body: unknown
    ): Promise<unknown> {
        return this.request("PATCH", path, body);
    }

    public delete(path: string): Promise<unknown> {
        return this.request("DELETE", path);
    }
}