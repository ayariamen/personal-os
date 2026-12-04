// MarkdownRenderer.jsx - High-performance offline markdown parser for Aegis Copilot
// Renders rich text, headings, bullet lists, blockquotes, and code blocks with 1-click Copy.

import React, { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

function CodeBlock({ code, language = "" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      margin: "12px 0",
      borderRadius: "10px",
      overflow: "hidden",
      border: "1px solid rgba(0, 242, 254, 0.2)",
      background: "#060913",
      boxShadow: "0 4px 16px rgba(0, 0, 0, 0.5)"
    }}>
      {/* Code Header Bar */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 12px",
        background: "rgba(17, 24, 39, 0.9)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        fontSize: "0.74rem",
        color: "var(--text-muted)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Terminal size={13} color="var(--cyan-primary)" />
          <span className="mono" style={{ textTransform: "uppercase", color: "var(--cyan-primary)", fontWeight: 700 }}>
            {language || "code"}
          </span>
        </div>
        <button
          onClick={handleCopy}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            background: copied ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 255, 255, 0.08)",
            color: copied ? "#34d399" : "#cbd5e1",
            border: "1px solid",
            borderColor: copied ? "rgba(16, 185, 129, 0.4)" : "rgba(255, 255, 255, 0.1)",
            borderRadius: "6px",
            padding: "3px 8px",
            fontSize: "0.7rem",
            cursor: "pointer",
            transition: "all 0.15s ease"
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      {/* Code Content */}
      <pre style={{
        margin: 0,
        padding: "12px 14px",
        overflowX: "auto",
        fontFamily: "var(--font-mono)",
        fontSize: "0.82rem",
        lineHeight: 1.55,
        color: "#e2e8f0"
      }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * Parses inline formatting: **bold**, `code`, *italic*
 */
function renderInlineFormatting(text) {
  if (!text) return null;

  // Split by code chunks first
  const codeRegex = /(`[^`]+`)/g;
  const parts = text.split(codeRegex);

  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      const inlineCode = part.slice(1, -1);
      return (
        <code
          key={index}
          className="mono"
          style={{
            background: "rgba(0, 242, 254, 0.1)",
            color: "var(--cyan-primary)",
            padding: "2px 6px",
            borderRadius: "5px",
            fontSize: "0.82em",
            border: "1px solid rgba(0, 242, 254, 0.25)"
          }}
        >
          {inlineCode}
        </code>
      );
    }

    // Process bold within this text
    const boldRegex = /(\*\*[^*]+\*\*)/g;
    const subParts = part.split(boldRegex);

    return (
      <React.Fragment key={index}>
        {subParts.map((sub, sIdx) => {
          if (sub.startsWith("**") && sub.endsWith("**")) {
            return (
              <strong key={sIdx} style={{ color: "#ffffff", fontWeight: 700 }}>
                {sub.slice(2, -2)}
              </strong>
            );
          }

          // Process italic
          const italicRegex = /(\*[^*]+\*)/g;
          const italicParts = sub.split(italicRegex);

          return (
            <React.Fragment key={sIdx}>
              {italicParts.map((it, itIdx) => {
                if (it.startsWith("*") && it.endsWith("*") && it.length > 2) {
                  return (
                    <em key={itIdx} style={{ color: "var(--text-muted)" }}>
                      {it.slice(1, -1)}
                    </em>
                  );
                }
                return it;
              })}
            </React.Fragment>
          );
        })}
      </React.Fragment>
    );
  });
}

export default function MarkdownRenderer({ content }) {
  if (!content) return null;

  // Split content by code blocks: ```lang ... ```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const elements = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore) {
      elements.push({ type: "text", content: textBefore });
    }

    const language = match[1] || "";
    const code = match[2]?.trim() || "";
    elements.push({ type: "code", language, code });

    lastIndex = match.index + match[0].length;
  }

  const remainingText = content.substring(lastIndex);
  if (remainingText) {
    elements.push({ type: "text", content: remainingText });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.88rem", lineHeight: 1.6 }}>
      {elements.map((el, elIdx) => {
        if (el.type === "code") {
          return <CodeBlock key={elIdx} code={el.code} language={el.language} />;
        }

        // Parse lines within text element
        const lines = el.content.split("\n");
        return (
          <div key={elIdx} style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) {
                return <div key={lIdx} style={{ height: "4px" }} />;
              }

              // Divider
              if (trimmed === "---") {
                return (
                  <hr
                    key={lIdx}
                    style={{
                      border: "none",
                      borderTop: "1px solid rgba(255, 255, 255, 0.1)",
                      margin: "8px 0"
                    }}
                  />
                );
              }

              // Headings
              if (trimmed.startsWith("### ")) {
                return (
                  <h3
                    key={lIdx}
                    style={{
                      fontSize: "1.05rem",
                      fontWeight: 800,
                      color: "#ffffff",
                      margin: "8px 0 4px 0",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    {renderInlineFormatting(trimmed.substring(4))}
                  </h3>
                );
              }

              if (trimmed.startsWith("#### ")) {
                return (
                  <h4
                    key={lIdx}
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: 700,
                      color: "var(--cyan-primary)",
                      margin: "6px 0 2px 0"
                    }}
                  >
                    {renderInlineFormatting(trimmed.substring(5))}
                  </h4>
                );
              }

              // Blockquote
              if (trimmed.startsWith("> ")) {
                return (
                  <blockquote
                    key={lIdx}
                    style={{
                      margin: "4px 0",
                      padding: "8px 12px",
                      background: "rgba(0, 242, 254, 0.05)",
                      borderLeft: "3px solid var(--cyan-primary)",
                      borderRadius: "0 8px 8px 0",
                      color: "var(--text-main)",
                      fontSize: "0.85rem"
                    }}
                  >
                    {renderInlineFormatting(trimmed.substring(2))}
                  </blockquote>
                );
              }

              // Unordered List Items: "- " or "* "
              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <div
                    key={lIdx}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      marginLeft: trimmed.startsWith("  ") ? "16px" : "4px"
                    }}
                  >
                    <span style={{ color: "var(--cyan-primary)", fontSize: "0.9rem", lineHeight: 1.4 }}>•</span>
                    <span style={{ flex: 1, color: "var(--text-main)" }}>
                      {renderInlineFormatting(trimmed.replace(/^[-*]\s+/, ""))}
                    </span>
                  </div>
                );
              }

              // Ordered List Items: "1. ", "2. ", etc.
              const olMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
              if (olMatch) {
                return (
                  <div
                    key={lIdx}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      marginLeft: "4px"
                    }}
                  >
                    <span className="mono" style={{ color: "var(--purple-special)", fontWeight: 700, fontSize: "0.82rem" }}>
                      {olMatch[1]}.
                    </span>
                    <span style={{ flex: 1, color: "var(--text-main)" }}>
                      {renderInlineFormatting(olMatch[2])}
                    </span>
                  </div>
                );
              }

              // Default paragraph line
              return (
                <p key={lIdx} style={{ margin: 0, color: "var(--text-main)" }}>
                  {renderInlineFormatting(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
