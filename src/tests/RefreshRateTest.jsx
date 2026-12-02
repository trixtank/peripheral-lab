import { useEffect, useRef } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { MonitorPlay, RotateCcw } from "lucide-react";
import { TestPage, testPageProps } from "../components/TestPage.jsx";
import { COMMON_RATES, closestCommonRate, reachesRate, refreshTier } from "../lib/frames.js";
import { useFrameStats } from "../lib/useFrameStats.js";

const BEAM_SPEED_PX = 520; // Per second, so the beam crosses at the same pace on every display.

/** A beam that sweeps across a grid once per frame; judder or tearing shows sync problems. */
function ScanField({ label }) {
  const fieldRef = useRef(null);
  const beamRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    let travel = 1;
    let start = 0;
    // Measured on resize only: reading layout inside the frame loop would skew the frame timing.
    const measure = () => {
      if (fieldRef.current) travel = Math.max(1, fieldRef.current.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    if (fieldRef.current) observer.observe(fieldRef.current);
    measure();
    const loop = (now) => {
      if (!start) start = now;
      const x = (((now - start) / 1000) * BEAM_SPEED_PX) % travel;
      if (beamRef.current) beamRef.current.style.transform = `translateX(${x}px)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <span ref={fieldRef} className="scan-field" role="img" aria-label={label}>
      <i ref={beamRef} className="scan-beam" />
    </span>
  );
}

function StatTile({ label, value, unit, tone }) {
  return (
    <Card variant="muted" padding={4}>
      <VStack gap={1}>
        <Text type="label" color="secondary">{label}</Text>
        <HStack gap={1} vAlign="end">
          <Text type="large" weight="semibold" hasTabularNumbers color={value === null ? "disabled" : "primary"}>
            <span className={tone ? `tone-text is-${tone}` : undefined}>{value ?? "—"}</span>
          </Text>
          {unit && <Text type="supporting" color="secondary">{unit}</Text>}
        </HStack>
      </VStack>
    </Card>
  );
}

function confidenceTone(confidence) {
  if (confidence >= 90) return "success";
  if (confidence >= 70) return "warning";
  return "error";
}

function ReadingCard({ stats, onReset, t }) {
  const tier = refreshTier(stats?.hz);
  return (
    <Card padding={5}>
      <VStack gap={4}>
        <Text type="label" color="secondary">{t("refresh.detected")}</Text>
        <VStack gap={2} hAlign="start">
          <HStack gap={2} vAlign="end">
            <Text type="display-1" hasTabularNumbers color={stats ? "primary" : "disabled"}>{stats ? stats.hz : "—"}</Text>
            <Text type="large" color="secondary">Hz</Text>
          </HStack>
          {tier ? (
            <span className={`tone-pill is-${tier.tone}`}>{t(`refresh.tiers.${tier.key}`)}</span>
          ) : (
            <Text type="supporting" color="secondary">{t("checks.measuring")}</Text>
          )}
        </VStack>
        <Grid columns={2} gap={3}>
          <StatTile label={t("refresh.frameTime")} value={stats ? stats.frameTime.toFixed(2) : null} unit="ms" />
          <StatTile
            label={t("refresh.confidence")}
            value={stats ? `${stats.confidence}%` : null}
            tone={stats ? confidenceTone(stats.confidence) : undefined}
          />
        </Grid>
        <StatTile label={t("refresh.jitter")} value={stats ? stats.jitter.toFixed(3) : null} unit="ms²" />
        <Button variant="primary" label={t("refresh.remeasure")} icon={<Icon icon={RotateCcw} />} onClick={onReset} width="100%" />
      </VStack>
    </Card>
  );
}

function RateLadder({ hz, t }) {
  const yours = closestCommonRate(hz);
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <Heading level={2}>{t("refresh.common")}</Heading>
        <VStack gap={2} as="ul" className="plain-list">
          {COMMON_RATES.map((rate) => {
            const isMet = hz > 0 && reachesRate(hz, rate.hz);
            return (
              <HStack key={rate.hz} as="li" gap={3} vAlign="center">
                <Text type="code" hasTabularNumbers>{String(rate.hz).padStart(3, " ")}</Text>
                <StackItem size="fill">
                  <span className={`rate-bar${isMet ? " is-met" : ""}`} aria-hidden="true" />
                </StackItem>
                <Text type="supporting" color={rate.hz === yours ? "accent" : "secondary"}>
                  {rate.hz === yours ? t("refresh.yours") : t(`refresh.uses.${rate.key}`)}
                </Text>
              </HStack>
            );
          })}
        </VStack>
      </VStack>
    </Card>
  );
}

export function RefreshRateTest({ t }) {
  const { stats, isHidden, reset } = useFrameStats();
  const status = stats ? { label: `${stats.hz} Hz`, tone: "ok" } : { label: t("checks.measuring"), tone: "working" };

  return (
    <TestPage {...testPageProps("refresh-rate-test", t)} status={status}>
      {isHidden && <Banner status="warning" title={t("refresh.hidden")} collapsible={false} />}
      <HStack gap={6} vAlign="start" wrap="wrap">
        <StackItem className="split-main">
          <VStack gap={3}>
            <ScanField label={t("refresh.motion")} />
            <Card variant="muted" padding={4}>
              <HStack gap={3} vAlign="center" wrap="wrap">
                <HStack gap={2} vAlign="center">
                  <Icon icon={MonitorPlay} size="sm" color="secondary" />
                  <Text weight="semibold">{t("refresh.motion")}</Text>
                </HStack>
                <Text type="supporting" color="secondary" textWrap="pretty">{t("refresh.motionHint")}</Text>
              </HStack>
            </Card>
          </VStack>
        </StackItem>
        <StackItem className="split-side">
          <VStack gap={4}>
            <ReadingCard stats={stats} onReset={reset} t={t} />
            <RateLadder hz={stats?.hz ?? 0} t={t} />
          </VStack>
        </StackItem>
      </HStack>
    </TestPage>
  );
}
