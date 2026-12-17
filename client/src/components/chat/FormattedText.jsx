import React from "react";
import { Box } from "@mui/material";

// **bold** inside a line
const renderInline = (text) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );

const BULLET = /^\s*[-*]\s+/;

// Very small formatter for assistant replies: line breaks, bullet lines and **bold**.
const FormattedText = ({ text }) => {
  const blocks = [];
  for (const line of text.split("\n")) {
    const last = blocks[blocks.length - 1];
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
    } else if (line.trim()) {
      blocks.push({ type: "p", text: line });
    }
  }

  return (
    <>
      {blocks.map((block, i) =>
        block.type === "list" ? (
          <Box component="ul" key={i} sx={{ m: 0, my: 0.75, pl: 2.5 }}>
            {block.items.map((item, j) => (
              <li key={j}>{renderInline(item)}</li>
            ))}
          </Box>
        ) : (
          <Box key={i} sx={{ my: 0.75, "&:first-of-type": { mt: 0 }, "&:last-child": { mb: 0 } }}>
            {renderInline(block.text)}
          </Box>
        )
      )}
    </>
  );
};

export default FormattedText;
