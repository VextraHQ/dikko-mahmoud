import { StudioLoader } from "@/sanity/components/studio-loader";
import { StudioSetup } from "@/sanity/components/studio-setup";
import { deploymentDataset } from "@/lib/editor/deployment";
import { dataset, projectId, studioSetupProblem } from "@/sanity/env";

export default function AdminPage() {
  const problem = studioSetupProblem(projectId, dataset, deploymentDataset());
  return problem ? <StudioSetup problem={problem} /> : <StudioLoader />;
}
