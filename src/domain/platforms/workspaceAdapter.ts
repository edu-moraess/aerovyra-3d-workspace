import { getPlatformById } from "./registry";

/**
 * Bridges the workspace's UI keys to the stable IDs used by the domain registry.
 * Keep this mapping at the adapter boundary; renderer and UI components should
 * consume PlatformDefinition rather than maintain their own component catalogs.
 */
export const WORKSPACE_PLATFORM_REGISTRY_IDS: Readonly<Record<string, string>> = {
  aircraft: "FX-01",
  uav: "UAV-02",
  vessel: "NV-01",
  usv: "USV-03",
  "gripen-e": "GRIPEN-E",
  f35a: "F-35A",
  mq9b: "MQ-9B",
  "quad-uav": "QUAD-UAV",
  frigate: "FRIGATE-01",
  "patrol-vessel": "OPV-01",
};

export function getWorkspacePlatformDefinition(workspacePlatform: string) {
  const registryId = WORKSPACE_PLATFORM_REGISTRY_IDS[workspacePlatform];
  return registryId ? getPlatformById(registryId) : undefined;
}
