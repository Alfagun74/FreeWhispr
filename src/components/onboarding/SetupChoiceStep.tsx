import { useTranslation } from "react-i18next";
import { BanknoteCheck, GalleryVerticalEnd, KeyRound, Laptop, WifiOff, Zap } from "../icons";
import { getProviderIcon, isMonochromeProvider } from "@/utils/providerIcons";
import { cn } from "../lib/utils";
import type { OnboardingCompletionMode } from "./flow";

// What the Local card quotes until OnboardingFlow has worked out the local setup.
const DEFAULT_LOCAL_SPACE_GB = 2;

interface SetupChoiceStepProps {
  /**
   * Free space the local setup needs at least, in whole GB: dictation alone (the
   * optional rows turn off to fit), with the room its download reserves to unpack.
   */
  localSpaceGb?: number;
  onSelect: (mode: OnboardingCompletionMode) => void;
}

// Figma "Frame 49"–"Frame 52": row, gap 8, a 14px mark beside 14/140% body.
// The mark is tertiary grey; the card's action carries the accent.
//
// strokeWidth stays at the icon set's default 2 rather than the 1.16667 the
// export shows. Both describe the same line: Figma exports these at viewBox
// 0 0 14 14, so its 1.16667 is already in 14px space, while the icons draw in a
// 24 viewBox scaled down to 14 — 2 x (14/24) = 1.1667 device px, exactly the
// spec. Passing 1.167 here applies the scale twice and renders a 0.68px hairline.
function Feature({ icon: Icon, children }: { icon: typeof Zap; children: string }) {
  return (
    <li className="flex items-center gap-1.5 text-xs leading-[1.4] text-[var(--onboarding-text-primary)]">
      <Icon className="size-3 shrink-0 text-[var(--onboarding-text-tertiary)]" />
      {children}
    </li>
  );
}

// Compact setup card: content stays pinned to the top and the action to the bottom.
function SetupCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative flex h-[350px] w-68 shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface)] px-4 pb-5 pt-4 text-start">
      {children}
    </section>
  );
}

// Figma "Frame 25": pad 8 20, radius 38, 14/140% medium. Brand fill.
function CardAction({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="onboarding-pressable relative z-10 w-full rounded-[38px] bg-[var(--onboarding-accent)] px-4 py-1.5 text-xs font-medium leading-[1.4] text-[var(--onboarding-accent-foreground)] hover:brightness-95"
    >
      {children}
    </button>
  );
}

// The marks that stand for BYOK: the providers the next step offers first.
const BYOK_PREVIEW_PROVIDERS = ["openai", "gemini", "groq", "mistral", "xai", "elevenlabs"];

/**
 * The two ways FreeWhispr transcribes: the user's own API key, or whisper.cpp on
 * this computer. There is no vendor cloud to choose.
 */
export default function SetupChoiceStep({
  localSpaceGb = DEFAULT_LOCAL_SPACE_GB,
  onSelect,
}: SetupChoiceStepProps) {
  const { t } = useTranslation();

  return (
    // Figma "Frame 2147259042": row, gap 16, centred.
    <div className="onboarding-stagger mx-auto mt-5 flex w-full items-start justify-center gap-3">
      <SetupCard>
        <div className="flex flex-col gap-4">
          <span className="flex size-9 items-center justify-center rounded-full bg-[var(--onboarding-accent)] text-[var(--onboarding-accent-foreground)]">
            <KeyRound className="size-4" strokeWidth={2} aria-hidden="true" />
          </span>

          <div className="flex flex-col gap-1.5">
            <h2 className="onboarding-card-title text-[var(--onboarding-text-primary)]">
              {t("onboarding.rehaul.setupChoice.byok.title")}
            </h2>
            <p className="text-sm leading-[1.4] text-[var(--onboarding-text-secondary)]">
              {t("onboarding.rehaul.setupChoice.byok.description")}
            </p>
          </div>

          {/* The provider marks the next step picks from, stacked front-to-back on
              the same surface ring as the Local card's stack. */}
          <span className="flex -space-x-2">
            {BYOK_PREVIEW_PROVIDERS.map((provider) => (
              <span
                key={provider}
                className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-[var(--onboarding-inverse-surface)] ring-[1.33px] ring-[var(--onboarding-surface)]"
              >
                <img
                  src={getProviderIcon(provider)}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  draggable={false}
                  className={cn("size-4", isMonochromeProvider(provider) && "invert dark:invert-0")}
                />
              </span>
            ))}
          </span>
        </div>
        <CardAction onClick={() => onSelect("byok")}>{t("common.continue")}</CardAction>
      </SetupCard>

      <SetupCard>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            {/* Whisper.cpp is the one local engine: OpenAI's mark is the only
                organization behind it, so the stack collapses to that chip. */}
            <span className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-[var(--onboarding-inverse-surface)] ring-[1.33px] ring-[var(--onboarding-surface)]">
              <img
                src={getProviderIcon("openai")}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                className={cn("size-4", isMonochromeProvider("openai") && "invert dark:invert-0")}
              />
            </span>
            {/* Frame 49: pad 4 9, radius 47, surface-tertiary, 10/140%. */}
            <span className="rounded-[47px] bg-[var(--onboarding-surface-tertiary)] px-[9px] py-1 text-[10px] leading-[1.4] text-[var(--onboarding-text-primary)]">
              {t("onboarding.rehaul.setupChoice.local.badge")}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="onboarding-card-title text-[var(--onboarding-text-primary)]">
              {t("onboarding.rehaul.setupChoice.local.title")}
            </h2>
            <p className="text-sm leading-[1.4] text-[var(--onboarding-text-secondary)]">
              {t("onboarding.rehaul.setupChoice.local.description", {
                minimumSpace: localSpaceGb,
              })}
            </p>
          </div>
          {/* The four marks are the icon-set equivalents of the glyphs the
              Figma assets were exported from. */}
          <ul className="flex flex-col gap-2">
            <Feature icon={Laptop}>
              {t("onboarding.rehaul.setupChoice.local.features.device")}
            </Feature>
            <Feature icon={WifiOff}>
              {t("onboarding.rehaul.setupChoice.local.features.offline")}
            </Feature>
            <Feature icon={GalleryVerticalEnd}>
              {t("onboarding.rehaul.setupChoice.local.features.setup")}
            </Feature>
            <Feature icon={BanknoteCheck}>
              {t("onboarding.rehaul.setupChoice.local.features.free")}
            </Feature>
          </ul>
        </div>
        {/* Straight to the local setup step: it shows what will download and how
            big it is before anything starts. */}
        <CardAction onClick={() => onSelect("local")}>
          {t("onboarding.rehaul.setupChoice.local.download")}
        </CardAction>
      </SetupCard>
    </div>
  );
}
