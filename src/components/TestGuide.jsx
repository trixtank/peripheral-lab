import { Banner } from "@astryxdesign/core/Banner";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { GUIDES } from "../content/guides.js";
import { GuideCard, GuideTerms, GuideText } from "./Guide.jsx";

function Items({ items, isNumbered }) {
  return (
    <VStack gap={2} as={isNumbered ? "ol" : "ul"} className={isNumbered ? "plain-list is-numbered" : "plain-list"}>
      {items.map((item) => (
        <HStack key={item} as="li" className={isNumbered ? "list-step" : "list-tip"}>
          <Text type="supporting" color="secondary" textWrap="pretty">{item}</Text>
        </HStack>
      ))}
    </VStack>
  );
}

/** One guide card: any mix of paragraphs, bullets, numbered steps and terms. */
function GuideSection({ section }) {
  const paragraphs = [section.text].flat().filter(Boolean);
  return (
    <GuideCard title={section.title}>
      {paragraphs.map((paragraph) => (
        <GuideText key={paragraph}>{paragraph}</GuideText>
      ))}
      {section.items && <Items items={section.items} />}
      {section.steps && <Items items={section.steps} isNumbered />}
      {section.terms && <GuideTerms items={section.terms.map((term) => ({ ...term, key: term.term }))} />}
    </GuideCard>
  );
}

/**
 * Explanations shown under a test: what it checks, how to read results and common questions.
 * Gives visitors (and search engines) real content beyond the tool itself.
 * @param {{ id: string }} props
 */
export function TestGuide({ id }) {
  const guide = GUIDES[id];
  if (!guide) return null;
  return (
    <VStack gap={4} as="section" aria-label={guide.title}>
      <VStack gap={1}>
        <Heading level={2}>{guide.title}</Heading>
        {guide.intro && <GuideText>{guide.intro}</GuideText>}
      </VStack>
      <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
        {guide.sections.map((section) => (
          <GuideSection key={section.title} section={section} />
        ))}
        {guide.faq && (
          <GuideCard title="Frequently asked questions">
            <VStack gap={3}>
              {guide.faq.map((entry) => (
                <VStack key={entry.q} gap={1}>
                  <Text weight="semibold">{entry.q}</Text>
                  <GuideText>{entry.a}</GuideText>
                </VStack>
              ))}
            </VStack>
          </GuideCard>
        )}
      </Grid>
      {guide.note && <Banner status={guide.note.status || "info"} title={guide.note.title} description={guide.note.text} collapsible={false} />}
    </VStack>
  );
}
