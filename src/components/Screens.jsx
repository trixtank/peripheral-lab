"use client";

import dynamic from "next/dynamic";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ArrowRight } from "lucide-react";
import { useMediaDevices } from "../lib/media.js";
import { TESTS } from "../lib/tests.js";
import { useLab } from "./AppFrame.jsx";
import { TestGuide } from "./TestGuide.jsx";

/** Loads one named export as its own chunk, so each test page only downloads its own code. */
const load = (loader, name) => dynamic(() => loader().then((module) => module[name]));

const MicTest = load(() => import("../tests/MicTest.jsx"), "MicTest");
const AudioTest = load(() => import("../tests/AudioTest.jsx"), "AudioTest");
const WebcamTest = load(() => import("../tests/WebcamTest.jsx"), "WebcamTest");
const DecibelMeter = load(() => import("../tests/DecibelMeter.jsx"), "DecibelMeter");

/** Tests that need no device list. */
const SIMPLE_TESTS = {
  "bass-test": load(() => import("../tests/BassTest.jsx"), "BassTest"),
  keyboard: load(() => import("../tests/KeyboardTest.jsx"), "KeyboardTest"),
  "keyboard-chatter-test": load(() => import("../tests/KeyboardChecks.jsx"), "ChatterTest"),
  "keyboard-ghosting-test": load(() => import("../tests/KeyboardChecks.jsx"), "RolloverTest"),
  mouse: load(() => import("../tests/MouseTest.jsx"), "MouseTest"),
  "mouse-double-click-test": load(() => import("../tests/MouseChecks.jsx"), "DoubleClickTest"),
  "mouse-scroll-test": load(() => import("../tests/MouseChecks.jsx"), "ScrollTest"),
  "mouse-drift-test": load(() => import("../tests/MouseChecks.jsx"), "DriftTest"),
  "mouse-dpi-test": load(() => import("../tests/MouseChecks.jsx"), "DpiTest"),
  "mouse-polling-rate-test": load(() => import("../tests/MouseChecks.jsx"), "PollingTest"),
  gamepad: load(() => import("../tests/GamepadTest.jsx"), "GamepadTest"),
  "stick-drift-test": load(() => import("../tests/GamepadTest.jsx"), "StickDriftTest"),
  "dead-pixel-test": load(() => import("../tests/DeadPixelTest.jsx"), "DeadPixelTest"),
  "refresh-rate-test": load(() => import("../tests/RefreshRateTest.jsx"), "RefreshRateTest"),
  "monitor-ghosting-test": load(() => import("../tests/GhostingTest.jsx"), "GhostingTest"),
  speed: load(() => import("../tests/SpeedTest.jsx"), "SpeedTest"),
};

/** Mic, audio and webcam tests share the live list of media devices. */
function MediaTest({ id, t }) {
  const devices = useMediaDevices();
  if (id === "audio") return <AudioTest devices={devices.output} t={t} />;
  if (id === "webcam") return <WebcamTest devices={devices.video} refreshDevices={devices.refresh} t={t} />;
  if (id === "decibel-meter") return <DecibelMeter devices={devices.audio} refreshDevices={devices.refresh} t={t} />;
  return <MicTest devices={devices.audio} refreshDevices={devices.refresh} t={t} />;
}

/** Renders one hardware test with the translator, followed by its guide when it has one. */
export function TestScreen({ id }) {
  const { t } = useLab();
  const Test = SIMPLE_TESTS[id];
  return (
    <VStack gap={10}>
      {Test ? <Test t={t} /> : <MediaTest id={id} t={t} />}
      <TestGuide id={id} />
    </VStack>
  );
}

function TestCard({ test, t }) {
  return (
    <Card padding={5}>
      <VStack gap={3} height="100%">
        <HStack gap={3} vAlign="center">
          <NavIcon icon={<Icon icon={test.icon} size="sm" />} />
          <Heading level={3}>{t(`tests.${test.id}.label`)}</Heading>
        </HStack>
        <StackItem size="fill">
          <Text color="secondary" as="p" display="block" textWrap="pretty">
            {t(`tests.${test.id}.does`)}
          </Text>
        </StackItem>
        <HStack>
          <Button label={t("home.open")} href={test.path} endContent={<Icon icon={ArrowRight} />} />
        </HStack>
      </VStack>
    </Card>
  );
}

const FEATURED_TESTS = TESTS.filter((test) => test.isFeatured);

/** Landing page: what the site does and the most-used tests. The sidebar lists every test. */
export function HomeOverview() {
  const { t } = useLab();
  return (
    <VStack gap={8}>
      <VStack gap={3}>
        <Heading level={1} type="display-3">{t("home.title")}</Heading>
        <Text type="large" color="secondary" as="p" display="block" textWrap="pretty">
          {t("home.intro")}
        </Text>
      </VStack>
      <VStack gap={4}>
        <Heading level={2}>{t("home.popular")}</Heading>
        <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
          {FEATURED_TESTS.map((test) => (
            <TestCard key={test.id} test={test} t={t} />
          ))}
        </Grid>
        <Text type="supporting" color="secondary">
          {t("home.more", { count: TESTS.length - FEATURED_TESTS.length })}
        </Text>
      </VStack>
    </VStack>
  );
}
