"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@astryxdesign/core/DropdownMenu";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { LinkProvider } from "@astryxdesign/core/Link";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Theme } from "@astryxdesign/core/theme";
import { Languages, MessageSquare, Monitor, Moon, ScanLine, Sun } from "lucide-react";
import { defaultThemeSlug, themes } from "../astryx-themes";
import { LANGUAGES, createTranslator } from "../i18n.js";
import { SECTIONS, TESTS } from "../lib/tests.js";

const PREFS_KEY = "peripheral-lab:prefs";
const DEFAULT_PREFS = { mode: "dark", language: "en" };
const FEEDBACK_MAX_LENGTH = 5000;

const THEME_MODES = [
  { id: "system", icon: Monitor },
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
];

const LabContext = createContext({ t: createTranslator("en"), language: "en" });

/** Translator and language for the current visitor. */
export function useLab() {
  return useContext(LabContext);
}

function readPrefs() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "{}");
    return {
      mode: THEME_MODES.some((item) => item.id === stored.mode) ? stored.mode : DEFAULT_PREFS.mode,
      language: LANGUAGES.some((item) => item.id === stored.language) ? stored.language : DEFAULT_PREFS.language,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(prefs) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Storage is unavailable (private window); preferences just won't persist.
  }
}

function FeedbackDialog({ isOpen, onOpenChange, t }) {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);

  const close = () => {
    onOpenChange(false);
    setResult(null);
  };

  const submit = async () => {
    const text = message.trim();
    if (!text) {
      setResult({ type: "error", message: t("feedbackDialog.empty") });
      return;
    }
    try {
      const response = await fetch("/api/feedback/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, page: window.location.pathname }),
      });
      if (!response.ok) throw new Error(`Feedback request failed with ${response.status}`);
      setMessage("");
      setResult({ type: "success", message: t("feedbackDialog.sent") });
    } catch {
      setResult({ type: "error", message: t("feedbackDialog.failed") });
    }
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={(open) => (open ? onOpenChange(true) : close())} purpose="form" width={480}>
      <DialogHeader title={t("feedbackDialog.title")} subtitle={t("feedbackDialog.subtitle")} onOpenChange={close} />
      <VStack gap={4} padding={4}>
        <TextArea
          label={t("feedbackDialog.label")}
          isLabelHidden
          value={message}
          maxLength={FEEDBACK_MAX_LENGTH}
          onChange={(value) => {
            setMessage(value);
            if (result?.type === "error") setResult(null);
          }}
          rows={5}
          hasAutoFocus
          status={result ? { type: result.type, message: result.message } : undefined}
          width="100%"
        />
        <HStack gap={2} hAlign="end">
          <Button label={t("feedbackDialog.cancel")} variant="ghost" onClick={close} />
          <Button label={t("feedbackDialog.send")} variant="primary" clickAction={submit} />
        </HStack>
      </VStack>
    </Dialog>
  );
}

function PreferenceMenus({ mode, onModeChange, language, onLanguageChange, t }) {
  const currentMode = THEME_MODES.find((item) => item.id === mode) || THEME_MODES[0];
  const currentLanguage = LANGUAGES.find((item) => item.id === language) || LANGUAGES[0];
  return (
    <HStack gap={1} wrap="wrap">
      <DropdownMenu
        placement="above"
        button={{ label: t(`app.${currentMode.id}`), icon: <Icon icon={currentMode.icon} />, variant: "ghost", size: "sm" }}
      >
        <DropdownMenuRadioGroup label={t("app.theme")} value={mode} onChange={onModeChange}>
          {THEME_MODES.map((item) => (
            <DropdownMenuRadioItem key={item.id} value={item.id} label={t(`app.${item.id}`)} icon={item.icon} />
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenu>
      <DropdownMenu
        placement="above"
        button={{ label: currentLanguage.label, icon: <Icon icon={Languages} />, variant: "ghost", size: "sm" }}
      >
        <DropdownMenuRadioGroup label={t("app.language")} value={language} onChange={onLanguageChange}>
          {LANGUAGES.map((item) => (
            <DropdownMenuRadioItem key={item.id} value={item.id} label={item.label} />
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenu>
    </HStack>
  );
}

/** Site chrome shared by every page: theme, sidebar navigation, preferences and feedback. */
export function AppFrame({ children }) {
  const pathname = usePathname() || "/";
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const t = useMemo(() => createTranslator(prefs.language), [prefs.language]);
  const lab = useMemo(() => ({ t, language: prefs.language }), [t, prefs.language]);

  // Stored preferences are read after mount so the server-rendered HTML matches the first client render.
  useEffect(() => {
    setPrefs(readPrefs());
  }, []);

  useEffect(() => {
    document.documentElement.lang = prefs.language;
  }, [prefs.language]);

  const updatePrefs = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    savePrefs(next);
  };

  const sideNav = (
    <SideNav
      header={
        <SideNavHeading
          heading={t("app.name")}
          subheading={t("app.tagline")}
          headingHref="/"
          icon={<NavIcon icon={<Icon icon={ScanLine} size="sm" />} />}
        />
      }
      footer={
        <VStack gap={2}>
          <SideNavSection title={t("app.feedback")} isHeaderHidden>
            <SideNavItem label={t("app.feedback")} icon={MessageSquare} onClick={() => setIsFeedbackOpen(true)} />
          </SideNavSection>
          <PreferenceMenus
            mode={prefs.mode}
            onModeChange={(mode) => updatePrefs({ mode })}
            language={prefs.language}
            onLanguageChange={(language) => updatePrefs({ language })}
            t={t}
          />
        </VStack>
      }
    >
      {SECTIONS.map((section) => (
        <SideNavSection key={section} title={t(`app.sections.${section}`)}>
          {TESTS.filter((test) => test.section === section).map((test) => (
            <SideNavItem
              key={test.id}
              label={t(`tests.${test.id}.label`)}
              icon={test.icon}
              href={test.path}
              isSelected={pathname.startsWith(test.path)}
            />
          ))}
        </SideNavSection>
      ))}
    </SideNav>
  );

  return (
    <LabContext.Provider value={lab}>
      <Theme theme={themes[defaultThemeSlug]} mode={prefs.mode}>
        <LinkProvider component={Link}>
          <AppShell sideNav={sideNav}>
            <Layout
              height="fill"
              contentWidth={960}
              content={<LayoutContent padding={8}>{children}</LayoutContent>}
            />
          </AppShell>
          <FeedbackDialog isOpen={isFeedbackOpen} onOpenChange={setIsFeedbackOpen} t={t} />
        </LinkProvider>
      </Theme>
    </LabContext.Provider>
  );
}
