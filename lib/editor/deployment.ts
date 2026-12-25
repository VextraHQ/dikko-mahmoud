import { isLiveSite } from "@/lib/publication";

/**
 * The live site uses only the production dataset, and every other deployment
 * only review.
 */
export const deploymentDataset = () => (isLiveSite() ? "production" : "review");
