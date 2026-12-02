import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Info } from "lucide-react";
import { testHeading } from "../i18n.js";
import { usePermissionWatch } from "../lib/media.js";
import { getTest } from "../lib/tests.js";

const BADGE_VARIANT = {
  ok: "success",
  bad: "error",
  working: "info",
  warn: "warning",
  neutral: "neutral",
};

let lastKey = 0;
/** Unique React key for list items; timestamps can repeat at coarse timer resolution. */
export function nextKey() {
  lastKey += 1;
  return lastKey;
}

/**
 * Header props for a catalog test: icon, translated title, purpose and how-to.
 * @param {string} id
 * @param {(path: string) => string} t
 */
export function testPageProps(id, t) {
  return {
    icon: getTest(id).icon,
    title: testHeading(t, id),
    description: t(`tests.${id}.does`),
    instructions: t(`tests.${id}.instructions`),
    howToLabel: t("app.howTo"),
  };
}

/**
 * Shared frame for every test: title, one-line purpose, live status, and how-to.
 * @param {{
 *   icon: import("react").ComponentType,
 *   title: string,
 *   description: string,
 *   instructions: string,
 *   howToLabel: string,
 *   status: { label: string, tone: keyof typeof BADGE_VARIANT },
 *   children: import("react").ReactNode,
 * }} props
 */
export function TestPage({ icon, title, description, instructions, howToLabel, status, children }) {
  return (
    <VStack gap={6}>
      <VStack gap={4}>
        <HStack gap={4} vAlign="start" hAlign="between" wrap="wrap">
          <HStack gap={3} vAlign="center">
            <NavIcon icon={<Icon icon={icon} size="md" />} />
            <Heading level={1}>{title}</Heading>
          </HStack>
          <Badge variant={BADGE_VARIANT[status.tone] || "neutral"} label={status.label} />
        </HStack>
        <Text type="large" color="secondary" as="p" display="block" textWrap="pretty">
          {description}
        </Text>
        <HStack gap={2} vAlign="start">
          <StackItem>
            <Icon icon={Info} size="sm" color="secondary" />
          </StackItem>
          <Text type="supporting" color="secondary" as="p" display="block" textWrap="pretty">
            <Text weight="semibold" color="primary">{howToLabel}: </Text>
            {instructions}
          </Text>
        </HStack>
      </VStack>
      {children}
    </VStack>
  );
}

/**
 * Explains a blocked or missing device and offers a retry. Renders nothing for other states.
 * When `permission` is given and access is blocked, the test restarts by itself once the user
 * re-allows it in site settings, because browsers do not show the prompt a second time.
 * @param {{ statusKey: string, onRetry: () => void, permission?: "microphone" | "camera", t: (path: string) => string }} props
 */
export function AccessBanner({ statusKey, onRetry, permission, t }) {
  usePermissionWatch(permission, statusKey === "denied", onRetry);
  if (statusKey !== "denied" && statusKey !== "unavailable") return null;
  const isDenied = statusKey === "denied";
  return (
    <Banner
      status={isDenied ? "error" : "warning"}
      title={t(isDenied ? "common.blockedTitle" : "common.unavailableTitle")}
      description={t(isDenied ? "common.blockedBody" : "common.unavailableBody")}
      collapsible={false}
      // A blocked site never gets the prompt again, so retrying does nothing; recovery is automatic instead.
      endContent={isDenied ? undefined : <Button label={t("common.retry")} size="sm" onClick={onRetry} />}
    />
  );
}
