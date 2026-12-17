import React from "react";
import { Box, Button, Divider, Drawer, IconButton, Typography, useTheme } from "@mui/material";
import { CloseRounded } from "@mui/icons-material";
import StatusChip from "components/StatusChip";
import MonthlyBars from "components/MonthlyBars";
import ProductImage from "components/ProductImage";
import { capitalize, formatCurrency, formatCurrencyWhole, formatNumber } from "utils/format";

const Field = ({ label, children }) => {
  const { tokens } = useTheme();
  return (
    <Box>
      <Typography variant="caption" sx={{ color: tokens.muted }}>{label}</Typography>
      <Typography sx={{ fontWeight: 500 }}>{children}</Typography>
    </Box>
  );
};

const ProductDrawer = ({ product, lowStockThreshold, canManage, onClose, onEdit, onDelete }) => {
  const { tokens } = useTheme();
  const stat = product?.stat?.[0];
  const isLow = product && product.supply < lowStockThreshold;

  return (
    <Drawer anchor="right" open={Boolean(product)} onClose={onClose} slotProps={{ paper: { sx: { width: { xs: "100%", sm: 420 }, p: 3 } } }}>
      {product && (
        <>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Box>
              <Typography variant="caption" sx={{ color: tokens.muted }}>{capitalize(product.category)}</Typography>
              <Typography variant="h3">{product.name}</Typography>
            </Box>
            <IconButton onClick={onClose} aria-label="Close"><CloseRounded /></IconButton>
          </Box>

          <ProductImage src={product.imageUrl} alt={product.name} size={800} ratio="4 / 3" radius="10px" sx={{ width: "100%", mb: 0.75 }} />
          {product.imageCredit && (
            <Typography variant="caption" sx={{ color: tokens.muted, display: "block", mb: 2 }}>
              Photo by {product.imageCredit} on{" "}
              <a href={product.imageSource} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>Unsplash</a>
            </Typography>
          )}

          <Typography variant="body2" sx={{ color: tokens.muted, mb: 3 }}>{product.description || "No description."}</Typography>

          <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2.5} mb={3}>
            <Field label="Price">{formatCurrency(product.price)}</Field>
            <Field label="Rating">{Number(product.rating).toFixed(1)} / 5</Field>
            <Field label="In stock">
              {formatNumber(product.supply)} {isLow && <StatusChip status="low" label="Low stock" />}
            </Field>
            <Field label="Units sold (year)">{stat ? formatNumber(stat.yearlyTotalSoldUnits) : "–"}</Field>
            <Field label="Revenue (year)">{stat ? formatCurrencyWhole(stat.yearlySalesTotal) : "–"}</Field>
          </Box>

          <Divider sx={{ mb: 2.5 }} />
          <Typography variant="h5" mb={1.5}>Monthly sales{stat?.year ? ` · ${stat.year}` : ""}</Typography>
          {stat ? <MonthlyBars data={stat.monthlyData} /> : <Typography variant="body2" sx={{ color: tokens.muted }}>No sales data for this product.</Typography>}

          {canManage && (
            <Box display="flex" gap={1.5} mt="auto" pt={3}>
              <Button variant="contained" onClick={onEdit}>Edit</Button>
              <Button color="error" onClick={onDelete}>Delete</Button>
            </Box>
          )}
        </>
      )}
    </Drawer>
  );
};

export default ProductDrawer;
