type D1StatementResult<T> = {
    results?: T[];
    success: boolean;
    meta?: { last_row_id?: number };
};

type D1ApiResponse<T> = {
    success: boolean;
    result?: D1StatementResult<T>[];
    errors?: { message: string }[];
};

export interface D1Statement {
    sql: string;
    params?: (string | number | null)[];
}

const D1_API_BASE = "https://api.cloudflare.com/client/v4";

function getD1Config() {
    const accountId =
        process.env.CLOUDFLARE_ACCOUNT_ID ?? process.env.R2_ACCOUNT_ID;
    const databaseId = process.env.D1_DATABASE_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN ?? process.env.D1_API_TOKEN;

    const missing: string[] = [];
    if (!accountId) missing.push("CLOUDFLARE_ACCOUNT_ID");
    if (!databaseId) missing.push("D1_DATABASE_ID");
    if (!apiToken) missing.push("CLOUDFLARE_API_TOKEN");

    if (missing.length > 0) {
        throw new Error(`D1 config missing: ${missing.join(", ")}`);
    }

    return {
        accountId: accountId!,
        databaseId: databaseId!,
        apiToken: apiToken!,
    };
}

export async function queryD1<T = Record<string, unknown>>(
    sql: string,
    params: (string | number | null)[] = []
): Promise<D1StatementResult<T>> {
    const { accountId, databaseId, apiToken } = getD1Config();

    const res = await fetch(
        `${D1_API_BASE}/accounts/${accountId}/d1/database/${databaseId}/query`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ sql, params }),
            cache: "no-store",
        }
    );

    const data = (await res.json()) as D1ApiResponse<T>;
    if (!res.ok || !data.success) {
        throw new Error(data.errors?.[0]?.message ?? `D1 query failed (${res.status})`);
    }

    return data.result?.[0] ?? { results: [], success: true };
}

export async function batchD1(statements: D1Statement[]): Promise<void> {
    if (statements.length === 0) return;

    const { accountId, databaseId, apiToken } = getD1Config();

    const res = await fetch(
        `${D1_API_BASE}/accounts/${accountId}/d1/database/${databaseId}/query`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ batch: statements }),
            cache: "no-store",
        }
    );

    const data = (await res.json()) as D1ApiResponse<Record<string, unknown>>;
    if (!res.ok || !data.success) {
        throw new Error(data.errors?.[0]?.message ?? `D1 batch failed (${res.status})`);
    }
}