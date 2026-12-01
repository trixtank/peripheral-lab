import { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { Kbd } from "@astryxdesign/core/Kbd";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { RotateCcw } from "lucide-react";
import { TestPage, nextKey, testPageProps } from "../components/TestPage.jsx";
import { isTooFast } from "../lib/detectors.js";
import { KeyBlock, MAIN_ROWS, NAV_ROWS, NUMPAD_ROWS, historyLabel } from "./KeyboardTest.jsx";

const RECENT_LIMIT = 20;

/** Focusable area that receives key events and shows a prompt until it has focus. */
function KeySurface({ prompt, label, onKeyDown, onKeyUp, onBlur, children }) {
  const [isFocused, setIsFocused] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <span
      ref={ref}
      className={isFocused ? "keyboard-surface is-focused" : "keyboard-surface"}
      tabIndex={0}
      role="application"
      aria-label={label}
      onFocus={() => setIsFocused(true)}
      onBlur={() => {
        setIsFocused(false);
        onBlur?.();
      }}
      // Tab is left alone so keyboard users can always move focus out of the test area.
      onKeyDown={(event) => event.key !== "Tab" && onKeyDown(event)}
      onKeyUp={(event) => event.key !== "Tab" && onKeyUp(event)}
    >
      {children}
      {!isFocused && <span className="keyboard-prompt">{prompt}</span>}
    </span>
  );
}

/* ------------------------------- Chatter ------------------------------- */

const CHATTER_THRESHOLDS = [30, 50, 80];
const PRESSES_FOR_PASS = 40;

export function ChatterTest({ t }) {
  const [threshold, setThreshold] = useState(50);
  const [stats, setStats] = useState({});
  const [recent, setRecent] = useState([]);
  const lastUpRef = useRef({});

  const handleKeyDown = (event) => {
    event.preventDefault();
    if (event.repeat) return;
    const { code, key, timeStamp } = event;
    const lastUp = lastUpRef.current[code];
    const isChatter = isTooFast(lastUp === undefined ? null : timeStamp - lastUp, threshold);
    const label = historyLabel(key);
    setStats((current) => {
      const entry = current[code] || { label, presses: 0, chatters: 0 };
      return { ...current, [code]: { label, presses: entry.presses + 1, chatters: entry.chatters + (isChatter ? 1 : 0) } };
    });
    setRecent((current) => [{ id: nextKey(), label, isChatter }, ...current].slice(0, RECENT_LIMIT));
  };

  const handleKeyUp = (event) => {
    event.preventDefault();
    lastUpRef.current = { ...lastUpRef.current, [event.code]: event.timeStamp };
  };

  const reset = () => {
    setStats({});
    setRecent([]);
    lastUpRef.current = {};
  };

  const entries = Object.entries(stats);
  const presses = entries.reduce((sum, [, entry]) => sum + entry.presses, 0);
  const chatters = entries.reduce((sum, [, entry]) => sum + entry.chatters, 0);
  const chatterKeys = entries.filter(([, entry]) => entry.chatters > 0);
  const status = chatters
    ? { label: t("checks.issues"), tone: "warn" }
    : presses >= PRESSES_FOR_PASS
      ? { label: t("checks.pass"), tone: "ok" }
      : { label: t(presses ? "status.running" : "status.ready"), tone: presses ? "working" : "neutral" };

  return (
    <TestPage {...testPageProps("keyboard-chatter-test", t)} status={status}>
      {chatters > 0 && (
        <Banner
          status="warning"
          title={t("chatter.faultTitle", { count: chatters })}
          description={t("chatter.faultBody", { ms: threshold })}
          collapsible={false}
        />
      )}
      {chatters === 0 && presses >= PRESSES_FOR_PASS && (
        <Banner status="success" title={t("chatter.passTitle", { count: presses })} collapsible={false} />
      )}
      <Card padding={6}>
        <VStack gap={5}>
          <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
            <SegmentedControl label={t("checks.threshold")} value={String(threshold)} onChange={(value) => setThreshold(Number(value))}>
              {CHATTER_THRESHOLDS.map((ms) => (
                <SegmentedControlItem key={ms} value={String(ms)} label={`${ms} ms`} />
              ))}
            </SegmentedControl>
            <Button label={t("common.reset")} icon={<Icon icon={RotateCcw} />} onClick={reset} />
          </HStack>
          <KeySurface prompt={t("checks.pressHere")} label={t("tests.keyboard-chatter-test.label")} onKeyDown={handleKeyDown} onKeyUp={handleKeyUp}>
            <span className="chip-row is-centered">
              {recent.length ? (
                recent.map((item) => (
                  <span key={item.id} className={item.isChatter ? "chip is-bad" : "chip"}>{item.label}</span>
                ))
              ) : (
                <Text color="secondary">{t("checks.pressHere")}</Text>
              )}
            </span>
          </KeySurface>
          <MetadataList orientation="horizontal">
            <MetadataListItem label={t("chatter.presses")}>{presses}</MetadataListItem>
            <MetadataListItem label={t("chatter.chatters")}>{chatters}</MetadataListItem>
          </MetadataList>
          <VStack gap={2}>
            <Text type="label">{t("chatter.keys")}</Text>
            {chatterKeys.length ? (
              <HStack gap={2} wrap="wrap">
                {chatterKeys.map(([code, entry]) => (
                  <span key={code} className="chip is-bad">{`${entry.label} × ${entry.chatters}`}</span>
                ))}
              </HStack>
            ) : (
              <Text type="supporting" color="secondary">{t("chatter.none")}</Text>
            )}
          </VStack>
        </VStack>
      </Card>
    </TestPage>
  );
}

/* --------------------------- Ghosting / rollover --------------------------- */

export function RolloverTest({ t }) {
  const [held, setHeld] = useState(() => new Map());
  const [best, setBest] = useState(() => new Map());
  const heldRef = useRef(new Map());
  const bestRef = useRef(new Map());

  const updateHeld = (next) => {
    heldRef.current = next;
    setHeld(next);
    if (next.size > bestRef.current.size) {
      bestRef.current = next;
      setBest(next);
    }
  };

  const handleKeyDown = (event) => {
    event.preventDefault();
    if (heldRef.current.has(event.code)) return;
    updateHeld(new Map(heldRef.current).set(event.code, historyLabel(event.key)));
  };

  const handleKeyUp = (event) => {
    event.preventDefault();
    if (!heldRef.current.has(event.code)) return;
    const next = new Map(heldRef.current);
    next.delete(event.code);
    updateHeld(next);
  };

  const reset = () => {
    bestRef.current = new Map();
    setBest(new Map());
    updateHeld(new Map());
  };

  const heldCodes = new Set(held.keys());
  const bestCodes = new Set(best.keys());

  return (
    <TestPage
      {...testPageProps("keyboard-ghosting-test", t)}
      status={held.size ? { label: t("status.running"), tone: "working" } : { label: t(best.size ? "status.complete" : "status.ready"), tone: best.size ? "ok" : "neutral" }}
    >
      <Grid columns={{ minWidth: 200, max: 2 }} gap={4}>
        <Card variant="muted" padding={5}>
          <VStack gap={1}>
            <Text type="label" color="secondary">{t("rollover.now")}</Text>
            <Text type="display-1" hasTabularNumbers>{held.size}</Text>
          </VStack>
        </Card>
        <Card variant="muted" padding={5}>
          <VStack gap={1}>
            <Text type="label" color="secondary">{t("rollover.max")}</Text>
            <Text type="display-1" hasTabularNumbers>{best.size}</Text>
          </VStack>
        </Card>
      </Grid>
      <Card padding={0}>
        <KeySurface
          prompt={t("checks.pressHere")}
          label={t("tests.keyboard-ghosting-test.label")}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onBlur={() => updateHeld(new Map())}
        >
          <span className="keyboard-layout">
            <KeyBlock rows={MAIN_ROWS} pressed={heldCodes} tested={bestCodes} className="is-main" />
            <KeyBlock rows={NAV_ROWS} pressed={heldCodes} tested={bestCodes} className="is-nav" />
            <KeyBlock rows={NUMPAD_ROWS} pressed={heldCodes} tested={bestCodes} className="is-numpad" />
          </span>
        </KeySurface>
      </Card>
      <Card padding={6}>
        <VStack gap={4}>
          <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
            <VStack gap={2}>
              <Text type="label">{t("rollover.held")}</Text>
              {held.size ? (
                <HStack gap={2} wrap="wrap">
                  {[...held.entries()].map(([code, label]) => (
                    <Kbd key={code} keys={label} />
                  ))}
                </HStack>
              ) : (
                <Text type="supporting" color="secondary">{t("rollover.none")}</Text>
              )}
            </VStack>
            <Button label={t("common.reset")} icon={<Icon icon={RotateCcw} />} onClick={reset} />
          </HStack>
          <Text type="supporting" color="secondary">{t("rollover.tip")}</Text>
        </VStack>
      </Card>
    </TestPage>
  );
}
