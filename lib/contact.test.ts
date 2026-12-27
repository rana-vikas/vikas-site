import { describe, expect, it, vi } from "vitest";
import { WEB3FORMS_ENDPOINT, buildSubmission, sendContactMessage, type ContactMessage } from "./contact";

const message: ContactMessage = {
  name: "Jane Doe",
  email: "jane@example.com",
  message: "Hello there.",
  botcheck: false,
};

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
}

describe("buildSubmission", () => {
  it("sends the visitor's email as `email` so Web3Forms uses it as reply-to", () => {
    const body = buildSubmission(message, "key-123");
    expect(body).toMatchObject({
      access_key: "key-123",
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Hello there.",
      botcheck: false,
    });
    expect(body.subject).toContain("Jane Doe");
  });
});

describe("sendContactMessage", () => {
  it("posts JSON to Web3Forms and reports success", async () => {
    const fetchImpl = fakeFetch(200, { success: true, message: "Email sent successfully!" });
    await expect(sendContactMessage(message, { accessKey: "key-123", fetchImpl })).resolves.toEqual({ ok: true });

    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe(WEB3FORMS_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({ "Content-Type": "application/json", Accept: "application/json" });
    expect(JSON.parse(init.body).access_key).toBe("key-123");
  });

  it("pretends success for a bot without sending anything", async () => {
    const fetchImpl = fakeFetch(200, { success: true });
    await expect(
      sendContactMessage({ ...message, botcheck: true }, { accessKey: "key-123", fetchImpl }),
    ).resolves.toEqual({ ok: true });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails clearly when no access key is configured", async () => {
    const fetchImpl = fakeFetch(200, { success: true });
    const result = await sendContactMessage(message, { accessKey: "", fetchImpl });
    expect(result.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("reports rate limiting, API errors and network failures", async () => {
    const limited = await sendContactMessage(message, {
      accessKey: "k",
      fetchImpl: fakeFetch(429, { success: false, message: "Too may requests. Please try later!" }),
    });
    expect(limited).toEqual({ ok: false, error: expect.stringMatching(/try again in an hour/) });

    const rejected = await sendContactMessage(message, {
      accessKey: "k",
      fetchImpl: fakeFetch(400, { success: false, message: "Invalid access key" }),
    });
    expect(rejected).toEqual({ ok: false, error: expect.stringMatching(/email .* directly/) });

    const offline = await sendContactMessage(message, {
      accessKey: "k",
      fetchImpl: vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }) as unknown as typeof fetch,
    });
    expect(offline.ok).toBe(false);
  });
});
