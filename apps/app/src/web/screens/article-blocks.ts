export function splitArticleBlocks(body: string): string[] {
  return body
    .split(/\n{2,}/u)
    .flatMap((block) => {
      const out: string[] = [];
      let current = "";
      for (const line of block.trim().split("\n")) {
        if (/^#{1,2} /u.test(line)) {
          if (current !== "") out.push(current);
          out.push(line.trim());
          current = "";
        } else {
          current = current === "" ? line : `${current}\n${line}`;
        }
      }
      if (current !== "") out.push(current);
      return out;
    })
    .map((b) => b.trim())
    .filter(Boolean);
}
