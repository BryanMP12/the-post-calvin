/** The footer's Mailchimp form, from the MAILCHIMP_FORM_ACTION variable. */
export interface MailchimpForm {
  /** The form's action URL (Mailchimp's embedded-form endpoint). */
  readonly action: string;
  /**
   * Name of Mailchimp's anti-bot field (`b_{u}_{id}`): a hidden text input that must stay empty; Mailchimp
   * drops submissions that fill it.
   */
  readonly honeypotName: string;
}

const ID_PATTERN = /^[A-Za-z0-9]+$/;

/**
 * Validates the configured action: https, a `*.list-manage.com` host, the `/subscribe/post` path, and the
 * account (`u`) and list (`id`) parameters. Anything else (including empty) means no form.
 */
export function parseMailchimpAction(raw: string | undefined): MailchimpForm | null {
  const value = raw?.trim() ?? "";
  if (value === "" || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".list-manage.com")) return null;
  if (url.pathname.replace(/\/$/, "") !== "/subscribe/post") return null;
  const u = url.searchParams.get("u") ?? "";
  const id = url.searchParams.get("id") ?? "";
  if (!ID_PATTERN.test(u) || !ID_PATTERN.test(id)) return null;
  return { action: url.href, honeypotName: `b_${u}_${id}` };
}
