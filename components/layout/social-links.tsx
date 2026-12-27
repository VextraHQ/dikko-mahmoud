import { PreviewDestination } from "@/components/layout/preview-destination";
import { SocialIcon } from "@/components/layout/social-icon";
import { footer } from "@/content/footer";
import { cn } from "@/lib/utils";

/**
 * The firm's social profiles as round icon links. Profiles without a
 * confirmed address say that the link is coming soon instead. Used by the
 * footer and the Contact panel; `itemClassName` sets the circle's colours.
 */
export function SocialLinks({
  className,
  itemClassName,
  links,
}: {
  className?: string;
  itemClassName?: string;
  links: typeof footer.socialLinks;
}) {
  const item = cn(
    "flex size-11 items-center justify-center rounded-full text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-offset-2",
    itemClassName,
  );
  return (
    <ul className={cn("flex flex-wrap gap-3", className)}>
      {links.map((social) => (
        <li key={social.label}>
          {social.href ? (
            <a href={social.href} aria-label={social.label} className={item}>
              <SocialIcon platform={social.platform} />
            </a>
          ) : (
            <PreviewDestination notice={footer.socialPending(social.label)}>
              <button
                type="button"
                aria-label={`${social.label} — link coming soon`}
                className={item}
              >
                <SocialIcon platform={social.platform} />
              </button>
            </PreviewDestination>
          )}
        </li>
      ))}
    </ul>
  );
}
