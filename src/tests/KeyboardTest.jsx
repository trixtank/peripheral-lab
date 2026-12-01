import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { Kbd } from "@astryxdesign/core/Kbd";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Keyboard, RotateCcw } from "lucide-react";
import { TestPage, nextKey } from "../components/TestPage.jsx";
import { testHeading } from "../i18n.js";

const HISTORY_LIMIT = 12;

export const MAIN_ROWS = [
  ["Escape", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"],
  ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal", "Backspace"],
  ["Tab", "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight", "Backslash"],
  ["CapsLock", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote", "Enter"],
  ["ShiftLeft", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash", "ShiftRight"],
  ["ControlLeft", "MetaLeft", "AltLeft", "Space", "AltRight", "MetaRight", "ContextMenu", "ControlRight"],
];

export const NAV_ROWS = [
  ["PrintScreen", "ScrollLock", "Pause"],
  ["Insert", "Home", "PageUp"],
  ["Delete", "End", "PageDown"],
  ["", "", ""],
  ["", "ArrowUp", ""],
  ["ArrowLeft", "ArrowDown", "ArrowRight"],
];

export const NUMPAD_ROWS = [
  ["", "", "", ""],
  ["NumLock", "NumpadDivide", "NumpadMultiply", "NumpadSubtract"],
  ["Numpad7", "Numpad8", "Numpad9", "NumpadAdd"],
  ["Numpad4", "Numpad5", "Numpad6", ""],
  ["Numpad1", "Numpad2", "Numpad3", "NumpadEnter"],
  ["Numpad0", "NumpadDecimal", ""],
];

/** Key widths in key units (1 unit = one letter key). */
const KEY_UNITS = {
  Backspace: 2, Tab: 1.5, Backslash: 1.5, CapsLock: 1.75, Enter: 2.25, ShiftLeft: 2.25, ShiftRight: 2.75,
  ControlLeft: 1.25, MetaLeft: 1.25, AltLeft: 1.25, Space: 6.25, AltRight: 1.25, MetaRight: 1.25,
  ContextMenu: 1.25, ControlRight: 1.25, Numpad0: 2,
};

const KEY_LABELS = {
  ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", Backquote: "`", Backslash: "\\",
  BracketLeft: "[", BracketRight: "]", Comma: ",", ContextMenu: "Menu", Delete: "Del", Equal: "=",
  Insert: "Ins", MetaLeft: "Win", MetaRight: "Win", Minus: "-", NumpadAdd: "+", NumpadDecimal: ".",
  NumpadDivide: "/", NumpadMultiply: "*", NumpadSubtract: "-", NumpadEnter: "Enter", PageDown: "PgDn",
  PageUp: "PgUp", Pause: "Pause", Period: ".", PrintScreen: "PrtSc", Quote: "'", ScrollLock: "ScrLk",
  Semicolon: ";", Slash: "/", Escape: "Esc", Backspace: "Backspace", CapsLock: "Caps", NumLock: "Num",
  ControlLeft: "Ctrl", ControlRight: "Ctrl", ShiftLeft: "Shift", ShiftRight: "Shift", AltLeft: "Alt",
  AltRight: "Alt", Space: "Space",
};

function keyLabel(code) {
  return KEY_LABELS[code] || code.replace(/^(Key|Digit|Numpad)/, "");
}

/** Readable name for the history row; "+" would be read as a key-combination separator. */
export function historyLabel(key) {
  if (key === " ") return "Space";
  if (key === "+") return "Plus";
  return key;
}

function KeyCap({ code, isPressed, isTested }) {
  const units = KEY_UNITS[code] || 1;
  if (!code) return <span className="key is-blank" style={{ "--units": 1 }} />;
  const state = isPressed ? " is-pressed" : isTested ? " is-tested" : "";
  return (
    <span className={`key${state}`} style={{ "--units": units }}>
      {keyLabel(code)}
    </span>
  );
}

export function KeyBlock({ rows, pressed, tested, className }) {
  return (
    <span className={`key-block ${className}`}>
      {rows.map((row, rowIndex) => (
        <span className="key-row" key={rowIndex}>
          {row.map((code, index) => (
            <KeyCap key={`${rowIndex}-${index}-${code}`} code={code} isPressed={pressed.has(code)} isTested={tested.has(code)} />
          ))}
        </span>
      ))}
    </span>
  );
}

const MODIFIER_NAMES = [
  ["shiftKey", "Shift"],
  ["ctrlKey", "Ctrl"],
  ["altKey", "Alt"],
  ["metaKey", "Meta"],
];

export function KeyboardTest({ t }) {
  const [pressed, setPressed] = useState(() => new Set());
  const [tested, setTested] = useState(() => new Set());
  const [history, setHistory] = useState([]);
  const [lastEvent, setLastEvent] = useState(null);
  const [isFocused, setIsFocused] = useState(false);
  const surfaceRef = useRef(null);

  useEffect(() => {
    surfaceRef.current?.focus();
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === "Tab") return; // Let keyboard users move focus out of the test area.
    event.preventDefault();
    const { code, key, repeat } = event;
    setPressed((current) => new Set(current).add(code));
    setTested((current) => (current.has(code) ? current : new Set(current).add(code)));
    setLastEvent({
      code,
      key: historyLabel(key),
      repeat,
      modifiers: MODIFIER_NAMES.filter(([flag]) => event[flag]).map(([, name]) => name),
    });
    if (!repeat) {
      setHistory((current) => [{ id: nextKey(), label: historyLabel(key) }, ...current].slice(0, HISTORY_LIMIT));
    }
  };

  const handleKeyUp = (event) => {
    if (event.key === "Tab") return;
    event.preventDefault();
    setPressed((current) => {
      const next = new Set(current);
      next.delete(event.code);
      return next;
    });
  };

  const reset = () => {
    setPressed(new Set());
    setTested(new Set());
    setHistory([]);
    setLastEvent(null);
    surfaceRef.current?.focus();
  };

  const status = pressed.size
    ? { label: t("status.running"), tone: "working" }
    : { label: t("status.ready"), tone: "neutral" };

  return (
    <TestPage
      icon={Keyboard}
      title={testHeading(t, "keyboard")}
      description={t("tests.keyboard.does")}
      instructions={t("tests.keyboard.instructions")}
      howToLabel={t("app.howTo")}
      status={status}
    >
      <Card padding={0}>
        <span
          className={isFocused ? "keyboard-surface is-focused" : "keyboard-surface"}
          ref={surfaceRef}
          tabIndex={0}
          role="application"
          aria-label={t("tests.keyboard.label")}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            setPressed(new Set());
          }}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
        >
          <span className="keyboard-layout">
            <KeyBlock rows={MAIN_ROWS} pressed={pressed} tested={tested} className="is-main" />
            <KeyBlock rows={NAV_ROWS} pressed={pressed} tested={tested} className="is-nav" />
            <KeyBlock rows={NUMPAD_ROWS} pressed={pressed} tested={tested} className="is-numpad" />
          </span>
          {!isFocused && <span className="keyboard-prompt">{t("keyboard.focusPrompt")}</span>}
        </span>
      </Card>

      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
            <MetadataList orientation="horizontal">
              <MetadataListItem label={t("keyboard.lastKey")}>
                {lastEvent ? `${lastEvent.key}${lastEvent.repeat ? ` (${t("keyboard.repeat")})` : ""}` : "—"}
              </MetadataListItem>
              <MetadataListItem label={t("keyboard.code")}>{lastEvent?.code || "—"}</MetadataListItem>
              <MetadataListItem label={t("keyboard.modifiers")}>
                {lastEvent?.modifiers.length ? lastEvent.modifiers.join(" + ") : "—"}
              </MetadataListItem>
              <MetadataListItem label={t("keyboard.tested")}>{tested.size}</MetadataListItem>
            </MetadataList>
            <Button label={t("common.reset")} icon={<Icon icon={RotateCcw} />} onClick={reset} />
          </HStack>
          <VStack gap={2}>
            <Text type="label">{t("keyboard.history")}</Text>
            {history.length ? (
              <HStack gap={2} wrap="wrap">
                {history.map((item) => (
                  <Kbd key={item.id} keys={item.label} />
                ))}
              </HStack>
            ) : (
              <Text type="supporting" color="secondary">{t("keyboard.noHistory")}</Text>
            )}
          </VStack>
        </VStack>
      </Card>
    </TestPage>
  );
}
