const read = (value: string | undefined) => value?.trim() || undefined;

export const projectId = read(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);

const datasets = ["review", "production"];

const requestedDataset = read(process.env.NEXT_PUBLIC_SANITY_DATASET);

export const dataset = requestedDataset ?? "review";

export const apiVersion = "2025-02-19";

/** What stops the Studio from opening, or null when it is ready. */
export function studioSetupProblem(
  project: string | undefined,
  requestedDataset: string | undefined,
) {
  if (!project) return "No Sanity project is set for this site yet.";
  if (!/^[a-z0-9-]+$/i.test(project))
    return "The Sanity project ID can contain only letters, numbers and dashes.";
  if (requestedDataset && !datasets.includes(requestedDataset))
    return `The Studio can use only these datasets: ${datasets.join(", ")}.`;
  return null;
}

export const setupProblem = studioSetupProblem(projectId, requestedDataset);
