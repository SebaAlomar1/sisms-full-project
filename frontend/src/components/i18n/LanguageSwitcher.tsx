import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { langBtn, langBtnActive, langSwitcher } from "../../theme/classes";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const isAr = i18n.language.startsWith("ar");

  return (
    <div className={langSwitcher} role="group" aria-label={t("language.label")}>
      <Globe className="ms-2 h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
      <button
        type="button"
        className={`${langBtn} ${!isAr ? langBtnActive : ""}`}
        aria-pressed={!isAr}
        aria-label={t("language.switchToEn")}
        onClick={() => void i18n.changeLanguage("en")}
      >
        {t("language.en")}
      </button>
      <button
        type="button"
        className={`${langBtn} ${isAr ? langBtnActive : ""}`}
        aria-pressed={isAr}
        aria-label={t("language.switchToAr")}
        onClick={() => void i18n.changeLanguage("ar")}
      >
        {t("language.ar")}
      </button>
    </div>
  );
}
