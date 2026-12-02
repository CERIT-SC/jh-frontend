import { Link, P } from "@e-infra/design-system";
import { BookOpen, Users } from "lucide-react";
import { LoginCard } from "../../routes/login/components/LoginCard";
import type { LoginPageProps } from "../types";
import { elterCopy, elterHomepage, elterLoginLogo } from "./copy";

export function ElterLoginPage({ link, children }: LoginPageProps) {
  return (
    <div className="elter-login dark" data-theme="elter">
      {children ?? (
        <LoginCard
          heading="Welcome to eLTER DataLabs"
          subtitle="Sign in to access your DataLabs workspace"
          logo={{ src: elterLoginLogo, alt: "eLTER" }}
          info={
            <P className="text-center text-sm leading-relaxed">
              To access the service, you must be a registered user of the{" "}
              <Link href={elterHomepage}>eLTER Research Infrastructure</Link>{" "}
              and have the Researcher role. If you are not yet registered or do
              not have the required role, the relevant application form(s) will
              be presented to you automatically upon login. Your application(s)
              will then be reviewed by the eLTER heads.
            </P>
          }
          links={[
            {
              label: "eLTER Homepage",
              href: elterHomepage,
              icon: <Users className="h-5 w-5 shrink-0" />,
            },
            {
              label: "Documentation",
              href: elterCopy.docs_url,
              icon: <BookOpen className="h-5 w-5 shrink-0" />,
            },
          ]}
          buttonText="Sign in via unified eLTER Login"
          link={link}
        />
      )}
    </div>
  );
}
