/**
 * The live site uses only the production dataset, and every other deployment
 * only review. Call it on the server: browsers can't see VERCEL_ENV.
 */
export function deploymentDataset() {
  return process.env.VERCEL_ENV === "production" ? "production" : "review";
}
