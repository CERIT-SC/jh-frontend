import {
  cn,
  Footer,
  FooterContent,
  FooterLeft,
  FooterLeftText,
  FooterLogo,
  FooterMeta,
  FooterNavHeading,
  FooterNavLink,
  FooterRight,
} from "@e-infra/design-system";
import type { FooterProps } from "../types";
import { elterCopy, elterHomepage, elterLogos } from "./copy";

export function ElterFooter({ className, logo }: FooterProps) {
  return (
    <Footer className={cn("dark bg-[#0a2033]", className)}>
      <FooterContent>
        <FooterLeft>
          <FooterLogo>
            <a
              href={`${elterHomepage}/`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={logo?.dark_src ?? logo?.src ?? elterLogos.dark}
                alt={logo?.alt ?? "eLTER RI"}
                className="h-14 w-auto opacity-90 transition-opacity hover:opacity-100"
              />
            </a>
          </FooterLogo>
          <FooterLeftText>
            Operated by {elterCopy.operator_names[0]}
          </FooterLeftText>
        </FooterLeft>
        <FooterRight>
          <nav aria-label="Quick Links" className="flex flex-col gap-2">
            <FooterNavHeading>Quick Links</FooterNavHeading>
            <FooterNavLink href="/hub">Home</FooterNavLink>
            <FooterNavLink href={elterCopy.docs_url}>
              Documentation
            </FooterNavLink>
            <FooterNavLink href="https://portal.elter-ri.eu/">
              eLTER Services
            </FooterNavLink>
          </nav>
          <nav aria-label="Information" className="flex flex-col gap-2">
            <FooterNavHeading>Information</FooterNavHeading>
            <FooterNavLink href={`mailto:${elterCopy.support_email}`}>
              Contacts
            </FooterNavLink>
            <FooterNavLink href={`${elterHomepage}/community`}>
              Community
            </FooterNavLink>
          </nav>
        </FooterRight>
      </FooterContent>
      <FooterMeta
        copyright={`Copyright © ${new Date().getFullYear()} e-INFRA CZ`}
      />
    </Footer>
  );
}
