import { ArrowRightIcon } from "@/components/ui/icons";
import { ButtonLink } from "@/components/ui/button-link";
import { LANDING_COPY, ROUTES } from "@/constants";
import { hasActiveSession } from "@/lib/auth/session";

export async function LandingCta() {
  const signedIn = await hasActiveSession();
  if (signedIn) {
    return (
      <ButtonLink href={ROUTES.today} className="w-full sm:w-auto">
        {LANDING_COPY.ctaLoggedIn}
        <ArrowRightIcon />
      </ButtonLink>
    );
  }
  return <LandingCtaFallback />;
}

export function LandingCtaFallback() {
  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <ButtonLink href={ROUTES.register} className="w-full sm:w-auto">
        {LANDING_COPY.ctaLoggedOut}
        <ArrowRightIcon />
      </ButtonLink>
      <ButtonLink href={ROUTES.login} variant="secondary" className="w-full sm:w-auto">
        {LANDING_COPY.ctaLogIn}
      </ButtonLink>
    </div>
  );
}
