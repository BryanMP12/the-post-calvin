import { describe, expect, it } from "vitest";
import { parseMailchimpAction } from "../../src/lib/subscribe";

describe("parseMailchimpAction", () => {
  it("accepts Mailchimp's embedded-form action and derives the honeypot field", () => {
    expect(
      parseMailchimpAction(" https://thepostcalvin.us1.list-manage.com/subscribe/post?u=abc123&id=def456 "),
    ).toEqual({
      action: "https://thepostcalvin.us1.list-manage.com/subscribe/post?u=abc123&id=def456",
      honeypotName: "b_abc123_def456",
    });
  });

  it.each([
    undefined,
    "",
    "http://x.us1.list-manage.com/subscribe/post?u=a&id=b",
    "https://evil.example/subscribe/post?u=a&id=b",
    "https://x.us1.list-manage.com.evil.example/subscribe/post?u=a&id=b",
    "https://x.us1.list-manage.com/other?u=a&id=b",
    "https://x.us1.list-manage.com/subscribe/post?u=a",
    "https://x.us1.list-manage.com/subscribe/post?u=a&id=<b>",
  ])("means no form for %s", (raw) => {
    expect(parseMailchimpAction(raw)).toBeNull();
  });
});
