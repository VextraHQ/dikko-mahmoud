import type { ReactElement } from "react";
import { render } from "react-email";

/** Both versions come from the same template, so they always say the same. */
export async function renderEmail(template: ReactElement) {
  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);
  return { html, text };
}
