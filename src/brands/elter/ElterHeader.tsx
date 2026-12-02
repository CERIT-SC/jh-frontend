import { HubHeader } from "../HubHeader";
import type { JupyterHubHeaderProps } from "../types";
import { elterCopy, elterLogos } from "./copy";

export function ElterHeader({ userName, logo }: JupyterHubHeaderProps) {
  return (
    <HubHeader
      userName={userName}
      theme="elter"
      className="dark bg-background text-text supports-backdrop-filter:bg-background"
      docsUrl={elterCopy.docs_url}
      docsLabel="Documentation"
      logo={
        <img
          src={logo?.dark_src ?? logo?.src ?? elterLogos.dark}
          alt={logo?.alt ?? "eLTER DataLabs"}
          className="h-14 w-auto object-contain"
        />
      }
    />
  );
}
