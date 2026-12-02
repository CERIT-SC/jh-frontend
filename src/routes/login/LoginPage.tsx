/**
 * @fileoverview The active brand owns the login presentation. Explicit
 * `instance.pages.login` content replaces its default card.
 */

import React from "react";
import { P } from "@e-infra/design-system";
import type { LoginPageProps } from "../../brands/types";
import { getBrand } from "../../brands/registry";
import { getInstanceConfig } from "@utils/instanceConfig";
import { LoginCard } from "./components/LoginCard";

const LoginPage: React.FC<LoginPageProps> = ({ buttonText, link }) => {
  const login = getInstanceConfig().config.pages.login;
  const BrandLoginPage = getBrand().slots.LoginPage;

  return (
    <BrandLoginPage buttonText={buttonText} link={link}>
      {login && (
        <LoginCard
          heading={login.heading}
          subtitle={login.subtitle}
          logo={login.logo}
          info={
            login.paragraphs.length > 0 ? (
              <>
                {login.paragraphs.map((text, index) => (
                  <P
                    key={index}
                    className="text-center text-sm leading-relaxed"
                  >
                    {text}
                  </P>
                ))}
              </>
            ) : undefined
          }
          links={login.links}
          buttonText={login.button_text}
          buttonImage={login.button_image}
          link={link}
        />
      )}
    </BrandLoginPage>
  );
};

export default LoginPage;
