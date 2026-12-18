import { createHash, createHmac } from "node:crypto";

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  endpoint: string;
  publicUrl: string;
}

function getR2Config(): R2Config {
  const accountId = process.env.R2_ACCOUNT_ID ?? process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_BUCKET_NAME;
  const endpoint = (
    process.env.R2_ENDPOINT ??
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "")
  ).replace(/\/+$/, "");
  const publicUrl = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

  const missing: string[] = [];
  if (!accountId) missing.push("R2_ACCOUNT_ID");
  if (!accessKeyId) missing.push("R2_ACCESS_KEY_ID");
  if (!secretAccessKey) missing.push("R2_SECRET_ACCESS_KEY");
  if (!bucketName) missing.push("R2_BUCKET_NAME");
  if (!endpoint) missing.push("R2_ENDPOINT");
  if (!publicUrl) missing.push("R2_PUBLIC_URL");

  if (missing.length > 0) {
    throw new Error(`R2 config missing: ${missing.join(", ")}`);
  }

  return {
    accountId: accountId!,
    accessKeyId: accessKeyId!,
    secretAccessKey: secretAccessKey!,
    bucketName: bucketName!,
    endpoint,
    publicUrl,
  };
}

function sha256Hex(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

function encodeR2Key(key: string): string {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/**
 * Signs an S3-compatible Cloudflare R2 request using AWS SigV4 (region: "auto")
 * without external SDK dependencies.
 */
function signR2Request(options: {
  method: "PUT" | "DELETE";
  key: string;
  body: Buffer;
  contentType?: string;
  config: R2Config;
}) {
  const { method, key, body, contentType, config } = options;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const encodedKey = encodeR2Key(key);
  const url = new URL(`${config.endpoint}/${config.bucketName}/${encodedKey}`);
  const payloadHash = sha256Hex(body);

  const headersToSign: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) {
    headersToSign["content-type"] = contentType;
  }

  const sortedHeaderKeys = Object.keys(headersToSign).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((k) => `${k}:${headersToSign[k]}\n`)
    .join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    method,
    url.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const fetchHeaders: Record<string, string> = {
    Authorization: authorization,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) {
    fetchHeaders["Content-Type"] = contentType;
  }

  return { url: url.toString(), headers: fetchHeaders };
}

export async function uploadProfileImageToR2(options: {
  key: string;
  body: Buffer;
  contentType: "image/png" | "image/jpeg";
}): Promise<{ key: string; url: string }> {
  const config = getR2Config();
  const signed = signR2Request({
    method: "PUT",
    key: options.key,
    body: options.body,
    contentType: options.contentType,
    config,
  });

  const res = await fetch(signed.url, {
    method: "PUT",
    headers: {
      ...signed.headers,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    body: new Uint8Array(options.body),
    cache: "no-store",
  });

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    throw new Error(
      `R2 upload failed (${res.status})${details ? `: ${details.slice(0, 200)}` : ""}`
    );
  }

  const publicUrl = `${config.publicUrl}/${encodeR2Key(options.key)}`;
  return { key: options.key, url: publicUrl };
}

export async function deleteFromR2(key: string): Promise<void> {
  const config = getR2Config();
  const signed = signR2Request({
    method: "DELETE",
    key,
    body: Buffer.alloc(0),
    config,
  });

  await fetch(signed.url, {
    method: "DELETE",
    headers: signed.headers,
    cache: "no-store",
  });
}
