import { TaggedText } from "../src/components/TaggedText.tsx";
import { reactRootHarness } from "./react-root.ts";

export const taggedHarness = reactRootHarness();

export function renderTagged(text: string, kind: "mention" | "hashtag" | "cashtag") {
  const calls: string[] = [];
  const record = (value: string) => calls.push(value);
  taggedHarness.render(
    <TaggedText
      text={text}
      showCashtags={kind === "cashtag"}
      {...(kind === "mention"
        ? { onMentionClick: record }
        : kind === "hashtag"
          ? { onHashtagClick: record }
          : { onCashtagClick: record })}
    />,
  );
  const labels = [...(taggedHarness.container?.querySelectorAll("button") ?? [])].map(
    (button) => button.textContent,
  );
  return { calls, labels };
}

export function hasLoneSurrogateTextNode() {
  const walker = document.createTreeWalker(taggedHarness.container as Node, NodeFilter.SHOW_TEXT);
  const textNodes: string[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode.textContent ?? "");
  return textNodes.some((node) => /^[\uD800-\uDFFF]$/.test(node));
}
