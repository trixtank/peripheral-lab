import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@astryxdesign/core/DropdownMenu";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Theme } from "@astryxdesign/core/theme";
import {
  Camera,
  Gamepad2,
  Gauge,
  Headphones,
  Keyboard,
  Languages,
  MessageSquare,
  Mic,
  Monitor,
  Moon,
  MousePointer2,
  ScanLine,
  Sun,
} from "lucide-react";
import { defaultThemeSlug, themes } from "./astryx-themes";
import { LANGUAGES, createTranslator } from "./i18n.js";
import { useMediaDevices } from "./lib/media.js";
import { AudioTest } from "./tests/AudioTest.jsx";
import { GamepadTest } from "./tests/GamepadTest.jsx";
import { KeyboardTest } from "./tests/KeyboardTest.jsx";
import { MicTest } from "./tests/MicTest.jsx";
import { MouseTest } from "./tests/MouseTest.jsx";
import { SpeedTest } from "./tests/SpeedTest.jsx";
import { WebcamTest } from "./tests/WebcamTest.jsx";

const PREFS_KEY = "peripheral-lab:prefs";
const DEFAULT_MODE = "dark";

const TESTS = [
  { id: "mic", path: "/mic/", icon: Mic, section: "media" },
  { id: "audio", path: "/audio/", icon: Headphones, section: "media" },
  { id: "webcam", path: "/webcam/", icon: Camera, section: "media" },
  { id: "keyboard", path: "/keyboard/", icon: Keyboard, section: "input" },
  { id: "mouse", path: "/mouse/", icon: MousePointer2, section: "input" },
  { id: "gamepad", path: "/gamepad/", icon: Gamepad2, section: "input" },
  { id: "speed", path: "/speed/", icon: Gauge, section: "network" },
];
const SECTIONS = ["media", "input", "network"];

const THEME_MODES = [
  { id: "system", icon: Monitor },
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
];

function testFromPath() {
  const path = window.location.pathname.toLowerCase();
  return TESTS.find((test) => path.startsWith(test.path))?.id ?? "mic";
}

function readPrefs() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "{}");
    return {
      mode: THEME_MODES.some((item) => item.id === stored.mode) ? stored.mode : DEFAULT_MODE,
      language: LANGUAGES.some((item) => item.id === stored.language) ? stored.language : "en",
    };
  } catch {
    return { mode: DEFAULT_MODE, language: "en" };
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
      const response = await fetch("/feedback", {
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

function ActiveTest({ id, devices, t }) {
  switch (id) {
    case "audio":
      return <AudioTest devices={devices.output} t={t} />;
    case "webcam":
      return <WebcamTest devices={devices.video} refreshDevices={devices.refresh} t={t} />;
    case "gamepad":
      return <GamepadTest t={t} />;
    case "keyboard":
      return <KeyboardTest t={t} />;
    case "mouse":
      return <MouseTest t={t} />;
    case "speed":
      return <SpeedTest t={t} />;
    default:
      return <MicTest devices={devices.audio} refreshDevices={devices.refresh} t={t} />;
  }
}

export default function App() {
  const [active, setActive] = useState(testFromPath);
  const [prefs, setPrefs] = useState(readPrefs);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const devices = useMediaDevices();
  const t = useMemo(() => createTranslator(prefs.language), [prefs.language]);

  useEffect(() => {
    const onPop = () => setActive(testFromPath());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.title = `${t(`tests.${active}.label`)} · ${t("app.name")}`;
    document.documentElement.lang = prefs.language;
  }, [active, prefs.language, t]);

  const updatePrefs = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    savePrefs(next);
  };

  const navigate = (event, test) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
    event.preventDefault();
    if (window.location.pathname !== test.path) window.history.pushState({}, "", test.path);
    setActive(test.id);
  };

  const sideNav = (
    <SideNav
      header={
        <SideNavHeading
          heading={t("app.name")}
          subheading={t("app.tagline")}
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
              isSelected={active === test.id}
              onClick={(event) => navigate(event, test)}
            />
          ))}
        </SideNavSection>
      ))}
    </SideNav>
  );

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={prefs.mode}>
      <AppShell sideNav={sideNav}>
        <Layout
          height="fill"
          contentWidth={960}
          content={
            <LayoutContent padding={8} label={t(`tests.${active}.label`)}>
              <ActiveTest key={active} id={active} devices={devices} t={t} />
            </LayoutContent>
          }
        />
      </AppShell>
      <FeedbackDialog isOpen={isFeedbackOpen} onOpenChange={setIsFeedbackOpen} t={t} />
    </Theme>
  );
}
