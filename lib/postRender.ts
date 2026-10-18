// Turns a post's Markdown into the kit's blog-post widgets (same classes as the demo, so the same CSS applies).
// Supported Markdown: paragraphs, ### headings, - lists (tick icons), images on their own line, and a two-column block:
//   ::: columns
//   Left column text.
//   |||
//   Right column text.
//   :::
// A line with <!-- break --> between paragraphs starts a new text block (slightly bigger gap, as in the kit).
import { marked, type Token, type Tokens } from "marked";

const T = {
  // The kit's text and heading blocks in the order they appear in its sample post (each has its own spacing).
  texts: ["<div class=\"elementor-element elementor-element-419444fe elementor-widget elementor-widget-text-editor\">{{C}}</div>", "<div class=\"elementor-element elementor-element-47f13a93 elementor-widget elementor-widget-text-editor\">{{C}}</div>", "<div class=\"elementor-element elementor-element-47f1b34d elementor-widget elementor-widget-text-editor\">{{C}}</div>", "<div class=\"elementor-element elementor-element-27290214 elementor-widget elementor-widget-text-editor\">{{C}}</div>", "<div class=\"elementor-element elementor-element-25c16f7c elementor-widget elementor-widget-text-editor\">{{C}}</div>", "<div class=\"elementor-element elementor-element-34c6ce9b elementor-widget elementor-widget-text-editor\">{{C}}</div>", "<div class=\"elementor-element elementor-element-458af488 elementor-widget elementor-widget-text-editor\">{{C}}</div>"],
  headings: ["<div class=\"elementor-element elementor-element-6bcae176 elementor-widget elementor-widget-heading\"><{{TAG}} class=\"elementor-heading-title elementor-size-default\">{{C}}</{{TAG}}></div>", "<div class=\"elementor-element elementor-element-552cf5fe elementor-widget elementor-widget-heading\"><{{TAG}} class=\"elementor-heading-title elementor-size-default\">{{C}}</{{TAG}}></div>", "<div class=\"elementor-element elementor-element-7b51cf5d elementor-widget elementor-widget-heading\"><{{TAG}} class=\"elementor-heading-title elementor-size-default\">{{C}}</{{TAG}}></div>", "<div class=\"elementor-element elementor-element-5deba23 elementor-widget elementor-widget-heading\"><{{TAG}} class=\"elementor-heading-title elementor-size-default\">{{C}}</{{TAG}}></div>"],
  image: "<div class=\"elementor-element elementor-element-1c922467 elementor-widget__width-inherit elementor-widget elementor-widget-gum_post_image\"><div class=\"elementor-widget-container\"><div class=\"blog-featureimage\" style=\"background-image: url({{SRC}})\"><img alt=\"{{ALT}}\" decoding=\"async\" src=\"{{SRC}}\" title=\"\"/></div></div></div>",
  list: "<div class=\"elementor-element elementor-element-f8578f7 elementor-icon-list--layout-traditional elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list\"><ul class=\"elementor-icon-list-items\">{{C}}</ul></div>",
  li: "<li class=\"elementor-icon-list-item\"><span class=\"elementor-icon-list-icon\"><i aria-hidden=\"true\" class=\"icon icon-tick\"></i></span><span class=\"elementor-icon-list-text\">{{C}}</span></li>",
  cols: "<div class=\"elementor-element elementor-element-4cf71800 e-con-full e-flex e-con e-child\"><div class=\"elementor-element elementor-element-2ddc32a9 e-con-full e-flex e-con e-child\"><div class=\"elementor-element elementor-element-6dbfa9af elementor-widget elementor-widget-text-editor\">{{A}}</div></div><div class=\"elementor-element elementor-element-48edab7d e-con-full e-flex e-con e-child\"><div class=\"elementor-element elementor-element-18aab74b elementor-widget elementor-widget-text-editor\">{{B}}</div></div></div>",
};

const pick = (arr: string[], i: number) => arr[Math.min(i, arr.length - 1)];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function renderTokens(tokens: Token[], state: { text: number; heading: number }): string {
  let out = "";
  let paras: Token[] = [];
  const flush = () => {
    if (!paras.length) return;
    const html = marked.parser(paras as Token[]);
    out += pick(T.texts, state.text++).replace("{{C}}", html);
    paras = [];
  };
  for (const t of tokens) {
    if (t.type === "space") continue;
    if (t.type === "paragraph") {
      const p = t as Tokens.Paragraph;
      const only = p.tokens?.filter((x) => !(x.type === "text" && !x.raw.trim()));
      if (only && only.length === 1 && only[0].type === "image") {
        flush();
        const img = only[0] as Tokens.Image;
        out += T.image.split("{{SRC}}").join(esc(img.href)).replace("{{ALT}}", esc(img.text || ""));
        continue;
      }
      paras.push(t);
      continue;
    }
    flush();
    if (t.type === "html" && /<!--\s*break\s*-->/.test(t.raw)) continue; // starts a new text block (the kit's block gap)
    if (t.type === "heading") {
      const h = t as Tokens.Heading;
      const tag = `h${Math.min(Math.max(h.depth, 2), 6)}`;
      out += pick(T.headings, state.heading++).split("{{TAG}}").join(tag).replace("{{C}}", marked.parseInline(h.text) as string);
    } else if (t.type === "list") {
      const l = t as Tokens.List;
      const items = l.items.map((it) => T.li.replace("{{C}}", marked.parseInline(it.text) as string)).join("");
      out += T.list.replace("{{C}}", items);
    } else {
      out += pick(T.texts, state.text++).replace("{{C}}", marked.parser([t] as Token[]));
    }
  }
  flush();
  return out;
}

export function renderPostBody(md: string): string {
  const state = { text: 0, heading: 0 };
  let out = "";
  const re = /^:::\s*columns\s*$([\s\S]*?)^:::\s*$/gm;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    out += renderTokens(marked.lexer(md.slice(last, m.index)), state);
    const [a, b = ""] = m[1].split(/^\|\|\|\s*$/m);
    out += T.cols.replace("{{A}}", marked.parse(a.trim()) as string).replace("{{B}}", marked.parse(b.trim()) as string);
    last = m.index + m[0].length;
  }
  out += renderTokens(marked.lexer(md.slice(last)), state);
  return out;
}
