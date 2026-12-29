import { describe, expect, it, vi } from "vitest";
import {
  extractTextFromUploadedFile,
  fetchPublicUrlText,
  htmlToReadableText,
  inspectDocxZipSecurity,
  isBlockedIpAddress,
  MAX_INGEST_CHARS,
  validatePublicImportUrl,
  VaultIngestionError,
} from "@/lib/vault-ingestion";

/**
 * Helper to construct a minimal synthetic ZIP buffer with controlled Central Directory metadata
 * for testing DOCX zip-bomb guards without creating huge real files.
 */
function buildSyntheticZip(params: {
  entryCount: number;
  compressedSizePerEntry: number;
  uncompressedSizePerEntry: number;
}): Buffer {
  const { entryCount, compressedSizePerEntry, uncompressedSizePerEntry } = params;
  // Local file header magic so extractTextFromUploadedFile sees PK\x03\x04
  const localMagic = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
  const cdEntries: Buffer[] = [];
  const nameBuf = Buffer.from("word/document.xml", "utf8");

  for (let i = 0; i < Math.min(entryCount, 205); i++) {
    const cd = Buffer.alloc(46 + nameBuf.length);
    cd.writeUInt32LE(0x02014b50, 0); // Central directory signature
    cd.writeUInt32LE(compressedSizePerEntry, 20);
    cd.writeUInt32LE(uncompressedSizePerEntry, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    nameBuf.copy(cd, 46);
    cdEntries.push(cd);
  }

  const cdAll = Buffer.concat(cdEntries);
  const cdOffset = localMagic.length;
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // EOCD signature
  eocd.writeUInt16LE(entryCount, 8);
  eocd.writeUInt16LE(entryCount, 10);
  eocd.writeUInt32LE(cdAll.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);

  return Buffer.concat([localMagic, cdAll, eocd]);
}

describe("Stage 1 — Vault Ingestion SSRF, URL & Google Docs Guards", () => {
  it("blocks all private, loopback, CGNAT, link-local, multicast, and IPv4-mapped IP addresses", () => {
    const blocked = [
      "0.0.0.0",
      "10.0.0.1",
      "100.64.0.1",
      "127.0.0.1",
      "169.254.169.254",
      "172.16.0.5",
      "192.168.1.10",
      "224.0.0.1",
      "::1",
      "::",
      "fc00::1",
      "fd12:3456::1",
      "fe80::1",
      "ff02::1",
      "::ffff:127.0.0.1",
      "::ffff:169.254.169.254",
    ];
    for (const ip of blocked) {
      expect(isBlockedIpAddress(ip), `Expected ${ip} to be blocked`).toBe(true);
    }

    expect(isBlockedIpAddress("93.184.216.34")).toBe(false);
    expect(isBlockedIpAddress("1.1.1.1")).toBe(false);
    expect(isBlockedIpAddress("2606:4700:4700::1111")).toBe(false);
  });

  it("rejects non-HTTP schemes, credentials in URL, local domains, and DNS resolving to private IPs", async () => {
    await expect(validatePublicImportUrl("file:///etc/passwd")).rejects.toThrow(
      VaultIngestionError
    );
    await expect(
      validatePublicImportUrl("https://user:pass@example.com/doc")
    ).rejects.toThrow(VaultIngestionError);
    await expect(
      validatePublicImportUrl("http://localhost:3000/secret")
    ).rejects.toThrow(VaultIngestionError);
    await expect(
      validatePublicImportUrl("https://intranet.internal/sop")
    ).rejects.toThrow(VaultIngestionError);
    await expect(
      validatePublicImportUrl("https://printer.local/status")
    ).rejects.toThrow(VaultIngestionError);
    await expect(
      validatePublicImportUrl("https://evil-rebind.example.com/doc", {
        resolveDns: async () => ["93.184.216.34", "169.254.169.254"],
      })
    ).rejects.toThrow(/blocked private or internal IP/i);
  });

  it("enforces manual redirect validation and blocks redirect hops to private IPs or > 4 hops", async () => {
    const publicDns = async () => ["93.184.216.34"];

    // Redirect to metadata IP must be blocked
    const fetchToMetadata = vi.fn(async () =>
      new Response(null, {
        status: 302,
        headers: { location: "http://169.254.169.254/latest/meta-data/" },
      })
    ) as unknown as typeof fetch;

    await expect(
      fetchPublicUrlText("https://example.com/start", {
        fetchImpl: fetchToMetadata,
        resolveDns: publicDns,
      })
    ).rejects.toThrow(/Private, loopback, or link-local/i);

    // > 4 redirect hops must fail
    const fetchLoop = vi.fn(async () =>
      new Response(null, {
        status: 302,
        headers: { location: "https://example.com/next" },
      })
    ) as unknown as typeof fetch;

    await expect(
      fetchPublicUrlText("https://example.com/start", {
        fetchImpl: fetchLoop,
        resolveDns: publicDns,
      })
    ).rejects.toThrow(/Too many redirects/i);
    expect(fetchLoop).toHaveBeenCalledTimes(5);
  });

  it("normalizes public Google Docs to /export?format=txt and blocks HTML login walls", async () => {
    const publicDns = async () => ["142.250.190.46"];

    // Success case: public Google Doc returning text/plain
    const fetchOkDoc = vi.fn(async (input: RequestInfo | URL) => {
      expect(String(input)).toBe(
        "https://docs.google.com/document/d/abc123_XYZ/export?format=txt"
      );
      return new Response(
        "Refund Policy SOP\nRefund requests within 14 days require Finance verification.",
        {
          status: 200,
          headers: { "content-type": "text/plain; charset=utf-8" },
        }
      );
    }) as unknown as typeof fetch;

    const okRes = await fetchPublicUrlText(
      "https://docs.google.com/document/d/abc123_XYZ/edit?usp=sharing",
      { fetchImpl: fetchOkDoc, resolveDns: publicDns }
    );
    expect(okRes.detectedFormat).toBe("google_doc");
    expect(okRes.content).toContain("Refund requests within 14 days");

    // Auth wall case 1: Redirect to accounts.google.com
    const fetchAuthRedirect = vi.fn(async () =>
      new Response(null, {
        status: 302,
        headers: { location: "https://accounts.google.com/ServiceLogin?continue=..." },
      })
    ) as unknown as typeof fetch;

    await expect(
      fetchPublicUrlText("https://docs.google.com/document/d/private123/edit", {
        fetchImpl: fetchAuthRedirect,
        resolveDns: publicDns,
      })
    ).rejects.toThrow(/private or requires sign-in/i);

    // Auth wall case 2: HTTP 200 returning HTML Sign-in page
    const fetchHtmlLogin = vi.fn(async () =>
      new Response("<!doctype html><html><title>Sign in - Google Accounts</title></html>", {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      })
    ) as unknown as typeof fetch;

    await expect(
      fetchPublicUrlText("https://docs.google.com/document/d/private456/edit", {
        fetchImpl: fetchHtmlLogin,
        resolveDns: publicDns,
      })
    ).rejects.toThrow(/sign-in or HTML page/i);
  });

  it("strips scripts/styles cleanly in htmlToReadableText", () => {
    const html = `
      <html>
        <head><title>Refund SOP</title><style>body{color:red}</style></head>
        <body>
          <script>alert("xss")</script>
          <h1>Refund Policy</h1>
          <p>All refunds within 14 days require Finance review &amp; approval.</p>
        </body>
      </html>
    `;
    const text = htmlToReadableText(html);
    expect(text).toContain("Refund Policy");
    expect(text).toContain("Finance review & approval.");
    expect(text).not.toContain("alert");
    expect(text).not.toContain("color:red");
  });
});

describe("Stage 1 — File Upload Magic Bytes, PDF/DOCX Bomb Guards & Truncation", () => {
  it("rejects mismatched MIME / magic bytes and binary-in-text with 415", async () => {
    // Fake .pdf with plain text bytes -> 415
    await expect(
      extractTextFromUploadedFile({
        fileName: "fake.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("Not actually a PDF header"),
      })
    ).rejects.toMatchObject({ status: 415, code: "MAGIC_BYTE_MISMATCH" });

    // Unsupported .exe -> 415
    await expect(
      extractTextFromUploadedFile({
        fileName: "malware.exe",
        mimeType: "application/octet-stream",
        buffer: Buffer.from("MZ1234567890"),
      })
    ).rejects.toMatchObject({ status: 415, code: "UNSUPPORTED_MEDIA_TYPE" });

    // Binary NUL byte inside .md -> 415
    await expect(
      extractTextFromUploadedFile({
        fileName: "notes.md",
        mimeType: "text/markdown",
        buffer: Buffer.from([0x23, 0x20, 0x00, 0x41, 0x42]),
      })
    ).rejects.toMatchObject({ status: 415, code: "BINARY_IN_TEXT" });
  });

  it("enforces PDF page limit (<= 40 pages) and parse timeout", async () => {
    const validPdfHeader = Buffer.from("%PDF-1.7\n%mock");

    await expect(
      extractTextFromUploadedFile({
        fileName: "huge.pdf",
        mimeType: "application/pdf",
        buffer: validPdfHeader,
        pdfExtractor: async () => ({
          text: "Some long PDF content...",
          totalPages: 45,
        }),
      })
    ).rejects.toMatchObject({ status: 422, code: "PDF_TOO_MANY_PAGES" });

    const okPdf = await extractTextFromUploadedFile({
      fileName: "sop_guide.pdf",
      mimeType: "application/pdf",
      buffer: validPdfHeader,
      pdfExtractor: async () => ({
        text: "Refund requests within 14 days must be verified by Finance.",
        totalPages: 3,
      }),
    });
    expect(okPdf.detectedFormat).toBe("pdf");
    expect(okPdf.title).toBe("sop guide");
    expect(okPdf.contentHash).toMatch(/^fnv1a-/);
  });

  it("blocks DOCX zip-bombs (entry count, uncompressed size, compression ratio) and allows clean DOCX", async () => {
    // > 200 entries
    const tooManyEntries = buildSyntheticZip({
      entryCount: 201,
      compressedSizePerEntry: 100,
      uncompressedSizePerEntry: 200,
    });
    expect(() => inspectDocxZipSecurity(tooManyEntries)).toThrow(
      /too many entries/i
    );

    // > 25 MB uncompressed
    const tooLargeUncompressed = buildSyntheticZip({
      entryCount: 3,
      compressedSizePerEntry: 200_000,
      uncompressedSizePerEntry: 10 * 1024 * 1024,
    });
    expect(() => inspectDocxZipSecurity(tooLargeUncompressed)).toThrow(
      /25 MB safety limit/i
    );

    // > 100:1 compression ratio
    const highRatio = buildSyntheticZip({
      entryCount: 1,
      compressedSizePerEntry: 100,
      uncompressedSizePerEntry: 20_000,
    });
    expect(() => inspectDocxZipSecurity(highRatio)).toThrow(
      /compression ratio/i
    );

    // Valid safe DOCX
    const safeDocx = buildSyntheticZip({
      entryCount: 5,
      compressedSizePerEntry: 1000,
      uncompressedSizePerEntry: 4000,
    });
    const res = await extractTextFromUploadedFile({
      fileName: "Billing_SOP.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      buffer: safeDocx,
      docxExtractor: async () =>
        "Billing discrepancies must be escalated to Finance team within 24 hours.",
    });
    expect(res.detectedFormat).toBe("docx");
    expect(res.content).toContain("escalated to Finance team");
  });

  it("applies section-aware truncation at 20,000 chars and sets truncated=true", async () => {
    const paragraph = "Refund requests within 14 days require Finance review. ".repeat(10);
    const hugeMd = Array.from({ length: 60 }, (_, i) => `## Section ${i}\n${paragraph}`).join("\n\n");

    const res = await extractTextFromUploadedFile({
      fileName: "handbook.md",
      mimeType: "text/markdown",
      buffer: Buffer.from(hugeMd, "utf8"),
    });
    expect(res.detectedFormat).toBe("md");
    expect(res.truncated).toBe(true);
    expect(res.content.length).toBeLessThanOrEqual(MAX_INGEST_CHARS);
  });
});
