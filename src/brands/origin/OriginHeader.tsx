import HubLogo from "@assets/images/hub-rectangle.svg";
import HubLogoDark from "@assets/images/hub-rectangle-dark.svg";
import { HubHeader } from "../HubHeader";
import type { JupyterHubHeaderProps } from "../types";
import { originCopy } from "./copy";

export function OriginHeader({ userName, logo }: JupyterHubHeaderProps) {
  const lightSrc = logo?.src ?? HubLogo;
  const darkSrc = logo?.dark_src ?? logo?.src ?? HubLogoDark;
  const alt = logo?.alt ?? "Logo";

  return (
    <HubHeader
      userName={userName}
      docsUrl={originCopy.docs_url}
      logo={
        <>
          <img
            className="block h-8 w-auto object-contain dark:hidden"
            src={lightSrc}
            alt={alt}
          />
          <img
            className="hidden h-8 w-auto object-contain dark:block"
            src={darkSrc}
            alt={alt}
          />
        </>
      }
    />
  );
}
