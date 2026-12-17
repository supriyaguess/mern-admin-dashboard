import React, { useState } from "react";
import { Box, useTheme } from "@mui/material";
import { ImageOutlined } from "@mui/icons-material";
import { productImage } from "utils/productImage";

// Square product photo with a neutral placeholder when there is no image or it fails to load.
const ProductImage = ({ src, alt = "", size = 400, ratio = "1 / 1", radius = "8px", sx }) => {
  const { tokens } = useTheme();
  const [failed, setFailed] = useState(false);
  const url = productImage(src, size);

  return (
    <Box sx={{ aspectRatio: ratio, borderRadius: radius, overflow: "hidden", background: tokens.hover, display: "grid", placeItems: "center", flexShrink: 0, ...sx }}>
      {url && !failed ? (
        <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      ) : (
        <ImageOutlined sx={{ color: tokens.muted, fontSize: 28 }} />
      )}
    </Box>
  );
};

export default ProductImage;
