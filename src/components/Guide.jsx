import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

/** One titled card in a test's guide section. */
export function GuideCard({ title, children }) {
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <Heading level={3}>{title}</Heading>
        {children}
      </VStack>
    </Card>
  );
}

/** A paragraph of guide text. */
export function GuideText({ children }) {
  return (
    <Text type="supporting" color="secondary" as="p" display="block" textWrap="pretty">
      {children}
    </Text>
  );
}

/**
 * Bulleted or numbered list whose items are i18n keys under `prefix`.
 * @param {{ prefix: string, items: string[], isNumbered?: boolean, t: (path: string) => string }} props
 */
export function GuideList({ prefix, items, isNumbered = false, t }) {
  return (
    <VStack gap={2} as={isNumbered ? "ol" : "ul"} className={isNumbered ? "plain-list is-numbered" : "plain-list"}>
      {items.map((item) => (
        <HStack key={item} as="li" className={isNumbered ? "list-step" : "list-tip"}>
          <Text type="supporting" color="secondary" textWrap="pretty">{t(`${prefix}.${item}`)}</Text>
        </HStack>
      ))}
    </VStack>
  );
}

/**
 * List of "Term: explanation" items, optionally marked with a colored dot.
 * @param {{ items: { key: string, term: string, body: string, tone?: string }[] }} props
 */
export function GuideTerms({ items }) {
  return (
    <VStack gap={2} as="ul" className="plain-list">
      {items.map((item) => (
        <HStack key={item.key} as="li" gap={2} vAlign="start">
          {item.tone && <span className={`tone-dot is-${item.tone}`} aria-hidden="true" />}
          <Text type="supporting" color="secondary" textWrap="pretty">
            <Text weight="semibold" color="primary">{`${item.term}: `}</Text>
            {item.body}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
}
