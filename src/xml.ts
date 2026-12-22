export function isWellFormedSvg(svg: string): { ok: boolean; reason?: string } {
  if (!svg.includes("<svg") || !svg.includes("</svg>")) {
    return { ok: false, reason: "missing svg root" };
  }
  if (/NaN|Infinity|undefined|null/.test(svg)) {
    return { ok: false, reason: "non-finite or invalid token in markup" };
  }
  if (!/\bviewBox\s*=/.test(svg)) {
    return { ok: false, reason: "missing viewBox" };
  }

  const stripped = svg.replace(/<\?xml[\s\S]*?\?>/, "").replace(/<!--[\s\S]*?-->/g, "");
  const tagRe = /<\/?([A-Za-z][\w:.-]*)\b[^>]*\/?>/g;
  const stack: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(stripped))) {
    const raw = match[0];
    const name = match[1];
    if (raw.startsWith("</")) {
      const last = stack.pop();
      if (last !== name) {
        return { ok: false, reason: `mismatched close tag ${name}, expected ${last ?? "none"}` };
      }
    } else if (!raw.endsWith("/>") && !raw.startsWith("<?")) {
      stack.push(name);
    }
  }
  if (stack.length) {
    return { ok: false, reason: `unclosed tags: ${stack.join(", ")}` };
  }
  return { ok: true };
}
