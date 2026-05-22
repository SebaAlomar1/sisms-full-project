import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, BookOpen, ClipboardList, LifeBuoy, LayoutDashboard } from "lucide-react";
import { useAppSelector } from "../hooks/useAppSelector";
import { homePathForRole } from "../utils/authPaths";
import { FadeIn } from "../components/motion/FadeIn";
import { StaggerGrid, StaggerItem } from "../components/motion/StaggerGrid";
import {
  btnLink,
  btnPrimary,
  btnSecondary,
  featureCard,
  featureIconWrap,
  heroBadge,
  heroSection,
  pageTitleLg,
  pageLead,
  sectionTitle,
} from "../theme/classes";

export function HomePage() {
  const { t } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const dashboardHref = user ? homePathForRole(user.role) : "/login";

  return (
    <div>
      <section className={heroSection}>
        <FadeIn className="mx-auto max-w-3xl text-center">
          <p className={heroBadge}>{t("home.badge")}</p>
          <h1 className={`mt-6 ${pageTitleLg}`}>
            <span className="text-gradient-brand">{t("home.title")}</span>
          </h1>
          <p className={`mt-6 text-lg sm:text-xl ${pageLead}`}>{t("home.subtitle")}</p>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            {user ? (
              <Link to={dashboardHref} className={btnPrimary}>
                {t("home.goDashboard")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
            ) : (
              <>
                <Link to="/register" className={btnPrimary}>
                  {t("home.createAccount")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                </Link>
                <Link to="/login" className={btnSecondary}>
                  {t("home.signIn")}
                </Link>
              </>
            )}
            <Link to="/kb" className={`${btnLink} inline-flex items-center gap-2`}>
              <BookOpen className="h-4 w-4" aria-hidden />
              {t("home.browseKb")}
            </Link>
          </div>
        </FadeIn>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="features-heading">
        <FadeIn delay={0.1}>
          <h2 id="features-heading" className={`text-center ${sectionTitle} text-2xl sm:text-3xl`}>
            {t("home.featuresTitle")}
          </h2>
        </FadeIn>
        <StaggerGrid className="mt-14 grid gap-8 sm:grid-cols-3">
          <StaggerItem>
            <div className={`group ${featureCard}`}>
              <div className={featureIconWrap("primary")}>
                <LifeBuoy className="h-7 w-7" aria-hidden />
              </div>
              <h3 className={`mt-5 text-lg font-semibold ${sectionTitle}`}>{t("home.employeeTitle")}</h3>
              <p className={`mt-2 ${pageLead}`}>{t("home.employeeDesc")}</p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className={`group ${featureCard}`}>
              <div className={featureIconWrap("accent")}>
                <ClipboardList className="h-7 w-7" aria-hidden />
              </div>
              <h3 className={`mt-5 text-lg font-semibold ${sectionTitle}`}>{t("home.techTitle")}</h3>
              <p className={`mt-2 ${pageLead}`}>{t("home.techDesc")}</p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className={`group ${featureCard}`}>
              <div className={featureIconWrap("secondary")}>
                <LayoutDashboard className="h-7 w-7" aria-hidden />
              </div>
              <h3 className={`mt-5 text-lg font-semibold ${sectionTitle}`}>{t("home.adminTitle")}</h3>
              <p className={`mt-2 ${pageLead}`}>{t("home.adminDesc")}</p>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </section>
    </div>
  );
}
