"use client";

import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ArrowRight, Home, ShieldCheck } from "lucide-react";
import { TESTS } from "../lib/tests.js";
import { GuideText } from "./Guide.jsx";
import { useLab } from "./AppFrame.jsx";

export const PRIVACY_UPDATED = "December 5, 2026";

// Kept in English like the test guides; it describes what the site actually does, so update it with any change.
const PRIVACY_SECTIONS = [
  {
    title: "Your devices stay private",
    text: [
      "Every test runs inside your browser. Sound from your microphone, video from your camera, your key presses, mouse movement, controller input and screen details are processed on your device and are never uploaded, recorded or stored by us.",
      "A microphone recording made in the microphone test exists only in your browser's memory and is discarded when you leave the page.",
    ],
  },
  {
    title: "What your browser stores",
    text: "We save your theme and language choice in your browser's local storage so they are remembered next time. We do not set cookies.",
  },
  {
    title: "Feedback",
    text: "If you send feedback, your message and the address of the page you were on are sent to Web3Forms, a form service that emails them to us. Please don't include personal details. Web3Forms' own privacy policy applies to the delivery.",
  },
  {
    title: "Internet speed test",
    text: "The speed test downloads and uploads test data to Cloudflare's speed test servers (speed.cloudflare.com). If those are blocked it may fall back to a Wikimedia image or this site. Like any website, those servers see your IP address. The test data is random and contains nothing about you. The test also asks Cloudflare which of its data centers answered, to show you the server's city; your IP address comes back with that answer and stays hidden on the page unless you choose to show it. We don't store either.",
  },
  {
    title: "Hosting",
    text: "Our hosting provider may keep standard server logs, such as IP address, browser type and time of request, to keep the site secure and running.",
  },
  {
    title: "Analytics and advertising",
    text: [
      "We count visits with Cloudflare Web Analytics so we know which tests people use. It sets no cookies, doesn't use your browser's storage and doesn't follow you across sites. It records things like the page address, the site you came from, your browser type, your country and how fast the page loaded, and we only see totals, not individual visitors.",
      "We don't show ads. If that changes, we'll update this page first and ask for consent where the law requires it.",
    ],
  },
  {
    title: "Questions and changes",
    text: "Use the Send feedback button in the menu to contact us. If we change this policy, the date at the top of this page changes too.",
  },
];

export function PrivacyPolicy() {
  return (
    <VStack gap={6}>
      <VStack gap={3}>
        <HStack gap={3} vAlign="center">
          <Icon icon={ShieldCheck} size="md" color="secondary" />
          <Heading level={1}>Privacy policy</Heading>
        </HStack>
        <Text type="large" color="secondary" as="p" display="block" textWrap="pretty">
          Short version: your microphone, camera and other devices are tested in your browser, and nothing they capture leaves your device.
        </Text>
        <Text type="supporting" color="secondary">{`Last updated: ${PRIVACY_UPDATED}`}</Text>
      </VStack>
      <VStack gap={4}>
        {PRIVACY_SECTIONS.map((section) => (
          <Card key={section.title} padding={5}>
            <VStack gap={2}>
              <Heading level={2}>{section.title}</Heading>
              {[section.text].flat().map((paragraph) => (
                <GuideText key={paragraph}>{paragraph}</GuideText>
              ))}
            </VStack>
          </Card>
        ))}
      </VStack>
    </VStack>
  );
}

const POPULAR = TESTS.filter((test) => test.isFeatured);

/** Shown for any address that isn't a page, with a way back to the tests. */
export function NotFoundView() {
  const { t } = useLab();
  return (
    <VStack gap={6}>
      <VStack gap={3}>
        <Text type="label" color="secondary">404</Text>
        <Heading level={1}>{t("notFound.title")}</Heading>
        <Text type="large" color="secondary" as="p" display="block" textWrap="pretty">{t("notFound.body")}</Text>
        <HStack>
          <Button variant="primary" label={t("notFound.home")} icon={<Icon icon={Home} />} href="/" />
        </HStack>
      </VStack>
      <Card padding={5}>
        <VStack gap={3}>
          <Heading level={2}>{t("home.popular")}</Heading>
          <HStack gap={2} wrap="wrap">
            {POPULAR.map((test) => (
              <Button key={test.id} size="sm" label={t(`tests.${test.id}.label`)} href={test.path} endContent={<Icon icon={ArrowRight} />} />
            ))}
          </HStack>
        </VStack>
      </Card>
    </VStack>
  );
}
