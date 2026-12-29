import dns from "node:dns/promises";
import net from "node:net";
import { computeVaultContentHash } from "@/lib/vault-rules";

export { computeVaultContentHash };

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_URL_BYTES = 2 * 1024 * 1024; // 2 MB raw stream cap
export const MAX_URL_TIMEOUT_MS = 5_000;
export const MAX_REDIRECT_HOPS = 4;
export const MAX_PDF_PAGES = 40;
export const MAX_PDF_PARSE_TIMEOUT_MS = 5_000;
export const MAX_DOCX_ENTRIES = 200;
export const MAX_DOCX_UNCOMPRESSED_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_DOCX_COMPRESSION_RATIO = 100;
export const MAX_INGEST_CHARS = 20_000;

export type VaultIngestFormat = "pdf" | "docx" | "md" | "txt" | "url" | "google_doc";

export class VaultIngestionError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code = "INGESTION_ERROR") {
    super(message);
    this.name = "VaultIngestionError";
    this.status = status;
    this.code = code;
  }
}

export type DnsResolverFn = (hostname: string) => Promise<string[]>;

const defaultDnsResolver: DnsResolverFn = async (hostname: string) => {
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  return records.map((r) => r.address);
};

/**
 * Checks whether an IPv4 or IPv6 address belongs to any private, loopback,
 * CGNAT, link-local, multicast, unspecified, or reserved range.
 */
export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!ip) return true;

  // Handle IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (ip.startsWith("::ffff:")) {
    const mapped = ip.slice("::ffff:".length);
    if (net.isIPv4(mapped)) {
      return isBlockedIpAddress(mapped);
    }
    const hexMatch = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1]!, 16);
      const lo = parseInt(hexMatch[2]!, 16);
      const dotted = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      return isBlockedIpAddress(dotted);
    }
    return true;
  }

  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map((n) => Number(n));
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts as [number, number, number, number];
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a >= 224) return true; // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.split("%")[0]!; // strip zone index if any
    if (normalized === "::" || normalized === "::1") return true;
    const firstHextet = parseInt(normalized.split(":")[0] || "0", 16);
    // fc00::/7 (Unique Local Address: fc00..fdff)
    if ((firstHextet & 0xfe00) === 0xfc00) return true;
    // fe80::/10 (Link-local: fe80..febf)
    if ((firstHextet & 0xffc0) === 0xfe80) return true;
    // ff00::/8 (Multicast)
    if ((firstHextet & 0xff00) === 0xff00) return true;
    return false;
  }

  return true;
}

/**
 * Converts a public Google Docs URL into its plain-text export endpoint.
 */
export function normalizeGoogleDocsUrl(url: URL): {
  targetUrl: URL;
  isGoogleDoc: boolean;
} {
  if (url.hostname.toLowerCase() === "docs.google.com") {
    const m = url.pathname.match(/^\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (m?.[1]) {
      return {
        targetUrl: new URL(
          `https://docs.google.com/document/d/${m[1]}/export?format=txt`
        ),
        isGoogleDoc: true,
      };
    }
  }
  return { targetUrl: url, isGoogleDoc: false };
}

/**
 * Validates that a URL is strictly public HTTP/HTTPS, has no userinfo,
 * does not target internal/local domains, and resolves strictly to public IPs.
 */
export async function validatePublicImportUrl(
  rawUrl: string,
  options?: { resolveDns?: DnsResolverFn }
): Promise<{ url: URL; isGoogleDoc: boolean }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new VaultIngestionError(422, "Invalid URL format.", "INVALID_URL");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new VaultIngestionError(
      422,
      "Only public HTTP and HTTPS URLs are allowed.",
      "SSRF_BLOCKED"
    );
  }

  if (parsed.username || parsed.password) {
    throw new VaultIngestionError(
      422,
      "URLs with embedded credentials are not allowed.",
      "SSRF_BLOCKED"
    );
  }

  const { targetUrl, isGoogleDoc } = normalizeGoogleDocsUrl(parsed);
  const host = targetUrl.hostname.toLowerCase().replace(/\.$/, "");

  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new VaultIngestionError(
      422,
      "Local and internal network URLs are not allowed.",
      "SSRF_BLOCKED"
    );
  }

  // Literal IP check
  const bareHost = host.replace(/^\[|\]$/g, "");
  if (net.isIP(bareHost)) {
    if (isBlockedIpAddress(bareHost)) {
      throw new VaultIngestionError(
        422,
        "Private, loopback, or link-local IP addresses are not allowed.",
        "SSRF_BLOCKED"
      );
    }
    return { url: targetUrl, isGoogleDoc };
  }

  // Pre-fetch DNS resolution check against all returned A / AAAA records
  const resolver = options?.resolveDns ?? defaultDnsResolver;
  let addresses: string[];
  try {
    addresses = await resolver(host);
  } catch {
    throw new VaultIngestionError(
      422,
      "Could not resolve URL hostname.",
      "DNS_FAILED"
    );
  }

  if (!addresses || addresses.length === 0) {
    throw new VaultIngestionError(
      422,
      "URL hostname did not resolve to any IP address.",
      "DNS_FAILED"
    );
  }

  for (const ip of addresses) {
    if (isBlockedIpAddress(ip)) {
      throw new VaultIngestionError(
        422,
        "URL resolves to a blocked private or internal IP address.",
        "SSRF_BLOCKED"
      );
    }
  }

  return { url: targetUrl, isGoogleDoc };
}

/**
 * Strips scripts, styles, and HTML tags into clean, readable plain text.
 */
export function htmlToReadableText(html: string): string {
  const withoutNoise = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const withBreaks = withoutNoise
    .replace(/<\/(p|div|section|article|li|tr|h[1-6]|blockquote)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = withBreaks
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");

  return decoded
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/**
 * Section-aware truncation to MAX_INGEST_CHARS preserving paragraph/heading boundaries.
 */
export function normalizeAndTruncateVaultText(raw: string): {
  content: string;
  truncated: boolean;
  contentHash: string;
} {
  const cleaned = raw
    .replace(/\uFEFF/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (cleaned.length < 10) {
    throw new VaultIngestionError(
      422,
      "Document contains too little readable text (minimum 10 characters).",
      "EMPTY_CONTENT"
    );
  }

  if (cleaned.length <= MAX_INGEST_CHARS) {
    return {
      content: cleaned,
      truncated: false,
      contentHash: computeVaultContentHash(cleaned),
    };
  }

  const slice = cleaned.slice(0, MAX_INGEST_CHARS);
  const lastParagraph = slice.lastIndexOf("\n\n");
  const lastNewline = slice.lastIndexOf("\n");
  const cutAt =
    lastParagraph > MAX_INGEST_CHARS * 0.75
      ? lastParagraph
      : lastNewline > MAX_INGEST_CHARS * 0.8
        ? lastNewline
        : MAX_INGEST_CHARS;

  const content = slice.slice(0, cutAt).trim();
  return {
    content,
    truncated: true,
    contentHash: computeVaultContentHash(content),
  };
}

async function readResponseWithByteLimit(
  response: Response,
  maxBytes: number
): Promise<Buffer> {
  const contentLengthHeader = response.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new VaultIngestionError(
        422,
        `Remote document exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB size limit.`,
        "URL_TOO_LARGE"
      );
    }
  }

  if (!response.body) {
    const ab = await response.arrayBuffer();
    if (ab.byteLength > maxBytes) {
      throw new VaultIngestionError(
        422,
        `Remote document exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB size limit.`,
        "URL_TOO_LARGE"
      );
    }
    return Buffer.from(ab);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new VaultIngestionError(
            422,
            `Remote document exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB size limit.`,
            "URL_TOO_LARGE"
          );
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}

function looksLikeGoogleAuthWall(text: string): boolean {
  const head = text.slice(0, 2000).toLowerCase();
  return (
    head.includes("<!doctype html") ||
    head.includes("<html") ||
    head.includes("<title>sign in") ||
    head.includes("accounts.google.com") ||
    head.includes("servicelogin")
  );
}

/**
 * Fetches a public webpage or public Google Doc with manual per-hop SSRF redirect
 * validation (max 4 hops), 5s timeout, 2MB stream cap, and Google Docs auth-wall detection.
 */
export async function fetchPublicUrlText(
  rawUrl: string,
  options?: {
    fetchImpl?: typeof fetch;
    resolveDns?: DnsResolverFn;
    timeoutMs?: number;
  }
): Promise<{
  title: string;
  content: string;
  truncated: boolean;
  detectedFormat: "url" | "google_doc";
  contentHash: string;
}> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? MAX_URL_TIMEOUT_MS;

  const initial = await validatePublicImportUrl(rawUrl, {
    resolveDns: options?.resolveDns,
  });

  let currentUrl = initial.url;
  const isGoogleDoc = initial.isGoogleDoc;
  let response: Response | null = null;

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      response = await fetchImpl(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "TheOmnexOS-VaultIngest/1.0",
          Accept: isGoogleDoc
            ? "text/plain, text/markdown;q=0.9"
            : "text/html, text/plain, text/markdown;q=0.9",
        },
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new VaultIngestionError(
          422,
          "Fetching URL timed out after 5 seconds.",
          "URL_TIMEOUT"
        );
      }
      throw new VaultIngestionError(
        422,
        "Could not fetch the provided URL.",
        "FETCH_FAILED"
      );
    } finally {
      clearTimeout(timer);
    }

    if (
      response.status >= 300 &&
      response.status < 400 &&
      response.headers.get("location")
    ) {
      if (hop === MAX_REDIRECT_HOPS) {
        throw new VaultIngestionError(
          422,
          `Too many redirects (maximum ${MAX_REDIRECT_HOPS} hops allowed).`,
          "TOO_MANY_REDIRECTS"
        );
      }
      const location = response.headers.get("location")!;
      const nextUrl = new URL(location, currentUrl);

      if (
        isGoogleDoc &&
        nextUrl.hostname.toLowerCase().includes("accounts.google.com")
      ) {
        throw new VaultIngestionError(
          422,
          "Google Doc is private or requires sign-in. Enable 'Anyone with the link can view' or upload as .docx/.pdf.",
          "GOOGLE_DOC_AUTH_WALL"
        );
      }

      const validatedNext = await validatePublicImportUrl(nextUrl.toString(), {
        resolveDns: options?.resolveDns,
      });
      currentUrl = validatedNext.url;
      continue;
    }

    break;
  }

  if (!response) {
    throw new VaultIngestionError(422, "No response from URL.", "FETCH_FAILED");
  }

  if (response.status !== 200) {
    if (isGoogleDoc) {
      throw new VaultIngestionError(
        422,
        `Google Doc could not be accessed (HTTP ${response.status}). Ensure 'Anyone with the link can view' is enabled.`,
        "GOOGLE_DOC_UNAVAILABLE"
      );
    }
    throw new VaultIngestionError(
      422,
      `Could not fetch URL (HTTP ${response.status}).`,
      "HTTP_ERROR"
    );
  }

  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  const rawBuffer = await readResponseWithByteLimit(response, MAX_URL_BYTES);
  const rawText = rawBuffer.toString("utf8");

  if (isGoogleDoc) {
    if (!contentType.includes("text/plain") || looksLikeGoogleAuthWall(rawText)) {
      throw new VaultIngestionError(
        422,
        "Google Doc returned a sign-in or HTML page instead of plain text. Enable public link sharing or upload as .docx/.pdf.",
        "GOOGLE_DOC_AUTH_WALL"
      );
    }
    const { content, truncated, contentHash } = normalizeAndTruncateVaultText(rawText);
    const firstLine = content.split("\n")[0]?.trim() || "Imported Google Doc";
    return {
      title: firstLine.slice(0, 120),
      content,
      truncated,
      detectedFormat: "google_doc",
      contentHash,
    };
  }

  let extractedTitle = currentUrl.hostname;
  let bodyText = rawText;

  if (contentType.includes("text/html") || rawText.trimStart().startsWith("<")) {
    const titleMatch = rawText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleMatch?.[1]) {
      const cleanedTitle = htmlToReadableText(titleMatch[1]).slice(0, 120);
      if (cleanedTitle) extractedTitle = cleanedTitle;
    }
    bodyText = htmlToReadableText(rawText);
  } else if (!contentType.includes("text/") && !contentType.includes("json")) {
    throw new VaultIngestionError(
      415,
      "URL must point to an HTML webpage, plain text, Markdown, or public Google Doc.",
      "UNSUPPORTED_URL_CONTENT"
    );
  }

  const { content, truncated, contentHash } = normalizeAndTruncateVaultText(bodyText);
  return {
    title: extractedTitle,
    content,
    truncated,
    detectedFormat: "url",
    contentHash,
  };
}

/**
 * Inspects ZIP Central Directory headers inside a .docx buffer BEFORE decompression
 * to block zip-bombs (entry count, total uncompressed size, and compression ratio).
 */
export function inspectDocxZipSecurity(buffer: Buffer): {
  entryCount: number;
  totalUncompressedBytes: number;
} {
  if (buffer.length < 22) {
    throw new VaultIngestionError(415, "Invalid DOCX archive.", "INVALID_DOCX");
  }

  // Locate End of Central Directory record (signature 0x06054b50) from end of buffer
  const minEocdOffset = Math.max(0, buffer.length - 65_557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minEocdOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new VaultIngestionError(
      415,
      "File is not a valid DOCX (ZIP) archive.",
      "INVALID_DOCX"
    );
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const cdSize = buffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);

  if (totalEntries > MAX_DOCX_ENTRIES) {
    throw new VaultIngestionError(
      422,
      `DOCX archive has too many entries (${totalEntries} > ${MAX_DOCX_ENTRIES}).`,
      "ZIP_BOMB_DETECTED"
    );
  }

  if (cdOffset + cdSize > buffer.length) {
    throw new VaultIngestionError(
      422,
      "Corrupted DOCX central directory.",
      "INVALID_DOCX"
    );
  }

  let cursor = cdOffset;
  let seen = 0;
  let totalUncompressed = 0;
  let totalCompressed = 0;

  while (cursor + 46 <= cdOffset + cdSize && seen < totalEntries) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) {
      throw new VaultIngestionError(
        422,
        "Invalid DOCX central directory header.",
        "INVALID_DOCX"
      );
    }
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const uncompressedSize = buffer.readUInt32LE(cursor + 24);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);

    totalCompressed += compressedSize;
    totalUncompressed += uncompressedSize;
    seen += 1;

    if (totalUncompressed > MAX_DOCX_UNCOMPRESSED_BYTES) {
      throw new VaultIngestionError(
        422,
        "DOCX decompressed size exceeds the 25 MB safety limit.",
        "ZIP_BOMB_DETECTED"
      );
    }

    if (
      compressedSize > 0 &&
      uncompressedSize / compressedSize > MAX_DOCX_COMPRESSION_RATIO
    ) {
      throw new VaultIngestionError(
        422,
        "DOCX compression ratio exceeds safety threshold (possible zip-bomb).",
        "ZIP_BOMB_DETECTED"
      );
    }

    cursor += 46 + nameLen + extraLen + commentLen;
  }

  if (
    totalCompressed > 0 &&
    totalUncompressed / totalCompressed > MAX_DOCX_COMPRESSION_RATIO
  ) {
    throw new VaultIngestionError(
      422,
      "DOCX total compression ratio exceeds safety threshold (possible zip-bomb).",
      "ZIP_BOMB_DETECTED"
    );
  }

  return { entryCount: seen, totalUncompressedBytes: totalUncompressed };
}

function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx >= 0 ? fileName.slice(idx + 1).toLowerCase().trim() : "";
}

function withTimeout<T>(promise: Promise<T>, ms: number, errorMessage: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer);
    }),
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new VaultIngestionError(422, errorMessage, "PARSE_TIMEOUT"));
      }, ms);
    }),
  ]);
}

export interface UploadedFileExtractOptions {
  fileName: string;
  mimeType?: string;
  buffer: Buffer;
  pdfExtractor?: (buffer: Buffer) => Promise<{ text: string; totalPages: number }>;
  docxExtractor?: (buffer: Buffer) => Promise<string>;
}

async function defaultPdfExtractor(
  buffer: Buffer
): Promise<{ text: string; totalPages: number }> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const totalPages = pdf.numPages;
  if (totalPages > MAX_PDF_PAGES) {
    throw new VaultIngestionError(
      422,
      `PDF has ${totalPages} pages, exceeding the ${MAX_PDF_PAGES}-page limit.`,
      "PDF_TOO_MANY_PAGES"
    );
  }
  const { text } = await extractText(pdf, { mergePages: true });
  return {
    text: Array.isArray(text) ? text.join("\n\n") : String(text ?? ""),
    totalPages,
  };
}

async function defaultDocxExtractor(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value ?? "";
}

/**
 * Validates file size, extension/MIME/magic bytes, and decompression limits,
 * then extracts normalized text in memory (zero DB writes on failure).
 */
export async function extractTextFromUploadedFile(
  options: UploadedFileExtractOptions
): Promise<{
  title: string;
  content: string;
  truncated: boolean;
  detectedFormat: "pdf" | "docx" | "md" | "txt";
  contentHash: string;
}> {
  const { fileName, buffer } = options;
  const mime = (options.mimeType ?? "").toLowerCase().trim();
  const ext = getFileExtension(fileName);

  if (buffer.length === 0) {
    throw new VaultIngestionError(422, "Uploaded file is empty.", "EMPTY_FILE");
  }

  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new VaultIngestionError(
      422,
      "File exceeds the 5 MB upload limit.",
      "FILE_TOO_LARGE"
    );
  }

  const cleanTitle =
    fileName
      .replace(/\.[^.]+$/, "")
      .replace(/[_-]+/g, " ")
      .trim()
      .slice(0, 120) || "Uploaded Document";

  if (ext === "pdf") {
    if (mime && mime !== "application/pdf" && mime !== "application/octet-stream") {
      throw new VaultIngestionError(
        415,
        "File MIME type does not match .pdf extension.",
        "MIME_MISMATCH"
      );
    }
    if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new VaultIngestionError(
        415,
        "File signature does not match a valid PDF document.",
        "MAGIC_BYTE_MISMATCH"
      );
    }

    const extractor = options.pdfExtractor ?? defaultPdfExtractor;
    const { text, totalPages } = await withTimeout(
      extractor(buffer),
      MAX_PDF_PARSE_TIMEOUT_MS,
      "PDF parsing timed out after 5 seconds."
    );
    if (totalPages > MAX_PDF_PAGES) {
      throw new VaultIngestionError(
        422,
        `PDF has ${totalPages} pages, exceeding the ${MAX_PDF_PAGES}-page limit.`,
        "PDF_TOO_MANY_PAGES"
      );
    }
    const { content, truncated, contentHash } = normalizeAndTruncateVaultText(text);
    return {
      title: cleanTitle,
      content,
      truncated,
      detectedFormat: "pdf",
      contentHash,
    };
  }

  if (ext === "docx") {
    const allowedDocxMimes = new Set([
      "",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/octet-stream",
      "application/zip",
    ]);
    if (!allowedDocxMimes.has(mime)) {
      throw new VaultIngestionError(
        415,
        "File MIME type does not match .docx extension.",
        "MIME_MISMATCH"
      );
    }
    const hasZipMagic =
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04;
    if (!hasZipMagic) {
      throw new VaultIngestionError(
        415,
        "File signature does not match a valid DOCX archive.",
        "MAGIC_BYTE_MISMATCH"
      );
    }

    inspectDocxZipSecurity(buffer);
    const extractor = options.docxExtractor ?? defaultDocxExtractor;
    const text = await withTimeout(
      extractor(buffer),
      MAX_PDF_PARSE_TIMEOUT_MS,
      "DOCX parsing timed out after 5 seconds."
    );
    const { content, truncated, contentHash } = normalizeAndTruncateVaultText(text);
    return {
      title: cleanTitle,
      content,
      truncated,
      detectedFormat: "docx",
      contentHash,
    };
  }

  if (ext === "md" || ext === "txt") {
    if (
      mime &&
      !mime.startsWith("text/") &&
      mime !== "application/octet-stream" &&
      mime !== "application/markdown"
    ) {
      throw new VaultIngestionError(
        415,
        `File MIME type does not match .${ext} text document.`,
        "MIME_MISMATCH"
      );
    }
    if (buffer.includes(0x00)) {
      throw new VaultIngestionError(
        415,
        "Binary content detected inside text/Markdown file.",
        "BINARY_IN_TEXT"
      );
    }
    const text = buffer.toString("utf8");
    const { content, truncated, contentHash } = normalizeAndTruncateVaultText(text);
    return {
      title: cleanTitle,
      content,
      truncated,
      detectedFormat: ext,
      contentHash,
    };
  }

  throw new VaultIngestionError(
    415,
    "Unsupported file type. Please upload .pdf, .docx, .md, or .txt.",
    "UNSUPPORTED_MEDIA_TYPE"
  );
}
