import type { ReactNode } from "react";
import { draftMode } from "next/headers";
import Link from "next/link";
import { VisualEditing } from "next-sanity/visual-editing";
import { SiteShell } from "@/components/layout/site-shell";
import { reviewContentEnabled } from "@/lib/editor/sanity-review";

// `profile` is the parallel slot for intercepted /people/[slug] overlays. It is
// null everywhere else, so an overlay never outlives its route.
export default async function SiteLayout({
  children,
  profile,
}: {
  children: ReactNode;
  profile: ReactNode;
}) {
  const preview = reviewContentEnabled() && (await draftMode()).isEnabled;
  return (
    <>
      {preview && (
        <div className="bg-navy-deep flex items-center justify-center gap-3 px-4 py-2 text-sm text-white">
          <span>Editor preview · unpublished changes may be visible</span>
          {/* Leave draft mode with a real navigation, not a prefetched link. */}
          <Link
            prefetch={false}
            className="underline"
            href="/api/draft-mode/disable"
          >
            Leave preview
          </Link>
        </div>
      )}
      <SiteShell>{children}</SiteShell>
      {profile}
      {preview && <VisualEditing />}
    </>
  );
}
