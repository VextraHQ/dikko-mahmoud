const steps = [
  "Write or edit the record. New ones start as Pending firm approval.",
  "Ask the approver to review it. Only the approver can set Firm publication approval.",
  "Once it is Approved, Publish turns on. Publish it to put it on the site.",
  "Editing an approved or withheld record sends it back to Pending. The version already on the site stays there until the new one is approved and published.",
  "To take something down, the approver sets Withheld and publishes, or uses Unpublish. If there is no draft yet, the first choice starts one; check it, then choose again. If the Home page features it, remove it there and publish the Home page first.",
  "A duplicate starts as Pending, even when the original is approved. A restored version needs a fresh decision too.",
];

const rules = [
  "The publication date is the date readers see. Enter it yourself.",
  "Every image needs alt text. Article images also need a credit.",
  "Article, profile and practice addresses can't change once published. Ask for a redirect instead.",
  "A person, practice or office shows up elsewhere only once it is approved. Until then, pages that point to it leave it out.",
  "Home only picks and orders records, so publishing it is enough. The records it shows still need their own approval.",
  "An office is entered once. Change its address or phone there and every page follows.",
  "A matter or client needs that client’s own consent to be named. Approving a practice or the Home page never approves the matters on it.",
  "Authors, practices and offices are chosen from existing records. Ask an administrator to add a missing one.",
];

export function EditingGuide() {
  return (
    <div
      style={{
        padding: "1.5rem",
        maxWidth: "40rem",
        lineHeight: 1.5,
        fontSize: "0.9375rem",
      }}
    >
      <h2 style={{ marginTop: 0 }}>How publishing works</h2>
      <p>
        Two things must be true before anything appears on the site: the record
        is published here, and the firm has approved it.
      </p>
      <ol>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h2>Rules to keep in mind</h2>
      <ul>
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </div>
  );
}
