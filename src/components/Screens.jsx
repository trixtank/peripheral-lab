"use client";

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
import { AudioTest } from "../tests/AudioTest.jsx";
import { GamepadTest } from "../tests/GamepadTest.jsx";
import { KeyboardTest } from "../tests/KeyboardTest.jsx";
import { MicTest } from "../tests/MicTest.jsx";
import { MouseTest } from "../tests/MouseTest.jsx";
import { SpeedTest } from "../tests/SpeedTest.jsx";
import { WebcamTest } from "../tests/WebcamTest.jsx";
import { useLab } from "./AppFrame.jsx";

/** Renders one hardware test with the shared device list and translator. */
export function TestScreen({ id }) {
  const { t } = useLab();
  const devices = useMediaDevices();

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

/** Landing page: what the site does and a card for every test. */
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
      <Grid columns={{ minWidth: 260, max: 3 }} gap={4}>
        {TESTS.map((test) => (
          <Card key={test.id} padding={5}>
            <VStack gap={3} height="100%">
              <HStack gap={3} vAlign="center">
                <NavIcon icon={<Icon icon={test.icon} size="sm" />} />
                <Heading level={2}>{t(`tests.${test.id}.label`)}</Heading>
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
        ))}
      </Grid>
    </VStack>
  );
}
