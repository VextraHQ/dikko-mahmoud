export function StudioSetup({ problem }: { problem: string }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 py-16">
      <h1 className="font-serif text-3xl">The Studio isn’t set up yet</h1>
      <p>{problem}</p>
      <p>
        A developer can add the settings listed under “Sanity settings” in{" "}
        <code>docs/environment.md</code>, then restart the site.
      </p>
    </main>
  );
}
