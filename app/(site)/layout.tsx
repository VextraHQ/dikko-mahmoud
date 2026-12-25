import type { ReactNode } from "react";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { SiteLink } from "@/components/layout/site-link";
import { SiteShell } from "@/components/layout/site-shell";
import { cmsEnabled } from "@/lib/editor/sanity-review";

// `profile` is the parallel slot for intercepted /people/[slug] overlays. It is
// null everywhere else, so an overlay never outlives its route.
export default async function SiteLayout({
  children,
  profile,
}: {
  children: ReactNode;
  profile: ReactNode;
}) {
  const preview = cmsEnabled() && (await draftMode()).isEnabled;
  return (
    <>
      {preview && (
        <div className="bg-navy-deep flex items-center justify-center gap-3 px-4 py-2 text-sm text-white">
          <span>Draft preview · You may see unpublished changes</span>
          <SiteLink
            available
            fullPageLoad
            className="underline"
            href="/api/draft-mode/disable"
          >
            Leave preview
          </SiteLink>
        </div>
      )}
      <SiteShell editorPreview={preview}>{children}</SiteShell>
      {profile}
      {preview && <VisualEditing />}
    </>
  );
}
