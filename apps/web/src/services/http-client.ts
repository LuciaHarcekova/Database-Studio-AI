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

    public async get(path: string): Promise<unknown> {
        const response = await fetch(
            `${this.baseUrl}${path}`,
            {
                method: "GET",
                headers: {
                    Accept: "application/json"
                }
            }
        );

        if (!response.ok) {
            throw new ApiError(
                response.status,
                `Request failed (${response.status})`
            );
        }

        return response.json();
    }
}