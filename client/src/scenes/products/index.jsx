import React, { useMemo, useState } from "react";
import { Box, Button, ButtonBase, Chip, MenuItem, Skeleton, TextField, Typography, useTheme } from "@mui/material";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { isAdminRole } from "state/authSlice";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from "state/api";
import PageHeader from "components/PageHeader";
import SearchField from "components/SearchField";
import StatusChip from "components/StatusChip";
import EmptyState from "components/EmptyState";
import ProductImage from "components/ProductImage";
import FormDialog from "components/FormDialog";
import ConfirmDialog from "components/ConfirmDialog";
import { useToast } from "components/ToastProvider";
import { capitalize, formatCurrency, formatNumber } from "utils/format";
import ProductDrawer from "./ProductDrawer";

// keep in sync with LOW_STOCK_THRESHOLD on the server
const LOW_STOCK = 50;

const PRODUCT_FIELDS = [
  { name: "name", label: "Name", required: true },
  { name: "category", label: "Category", required: true },
  { name: "price", label: "Price", type: "number", required: true },
  { name: "rating", label: "Rating (0-5)", type: "number" },
  { name: "supply", label: "Stock", type: "number" },
  { name: "description", label: "Description", multiline: true },
  { name: "imageUrl", label: "Image URL (https)" },
];

const ProductCard = ({ product, onOpen }) => {
  const { tokens } = useTheme();
  const isLow = product.supply < LOW_STOCK;

  return (
    <ButtonBase
      onClick={onOpen}
      sx={{
        display: "block",
        textAlign: "left",
        background: tokens.surface,
        border: `1px solid ${tokens.border}`,
        borderRadius: "10px",
        p: 0,
        overflow: "hidden",
        transition: "border-color 150ms",
        "&:hover": { borderColor: tokens.muted },
      }}
    >
      <ProductImage src={product.imageUrl} alt={product.name} ratio="4 / 3" radius={0} sx={{ width: "100%" }} />
      <Box p={2.25} width="100%">
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="caption" sx={{ color: tokens.muted }}>{capitalize(product.category)}</Typography>
          {isLow && <StatusChip status="low" label="Low stock" />}
        </Box>
        <Typography variant="h5" noWrap>{product.name}</Typography>
        <Typography sx={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em", mt: 0.5 }}>{formatCurrency(product.price)}</Typography>
        <Box display="flex" justifyContent="space-between" mt={1.5}>
          <Typography variant="caption" sx={{ color: tokens.muted }}>{formatNumber(product.supply)} in stock</Typography>
          <Typography variant="caption" sx={{ color: tokens.muted }}>★ {Number(product.rating).toFixed(1)}</Typography>
        </Box>
      </Box>
    </ButtonBase>
  );
};

const Products = () => {
  const toast = useToast();
  const canManage = isAdminRole(useSelector((s) => s.auth.user));
  const { data, isLoading } = useGetProductsQuery();
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const [params, setParams] = useSearchParams();
  const lowOnly = params.get("stock") === "low";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [dialog, setDialog] = useState(null); // { mode: "create" } | { mode: "edit", product }
  const [toDelete, setToDelete] = useState(null);

  const categories = useMemo(() => [...new Set((data || []).map((p) => p.category))].sort(), [data]);
  const lowCount = useMemo(() => (data || []).filter((p) => p.supply < LOW_STOCK).length, [data]);
  const selected = data?.find((p) => p._id === selectedId) || null;

  const visible = useMemo(
    () =>
      (data || []).filter(
        (p) =>
          (category === "all" || p.category === category) &&
          (!lowOnly || p.supply < LOW_STOCK) &&
          p.name.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [data, category, lowOnly, search]
  );

  const toggleLow = () => {
    const next = new URLSearchParams(params);
    lowOnly ? next.delete("stock") : next.set("stock", "low");
    setParams(next, { replace: true });
  };

  const handleSave = async (values) => {
    if (dialog.mode === "edit") {
      await updateProduct({ id: dialog.product._id, ...values }).unwrap();
      toast.success(`Saved "${values.name}"`);
    } else {
      await createProduct(values).unwrap();
      toast.success(`Added "${values.name}"`);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProduct(toDelete._id).unwrap();
      toast.success(`Deleted "${toDelete.name}"`);
      setSelectedId(null);
    } catch {
      toast.error("Couldn't delete the product");
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={data ? `${data.length} products · ${lowCount} low on stock` : "Your catalog"}
        actions={canManage && <Button variant="contained" onClick={() => setDialog({ mode: "create" })}>Add product</Button>}
      />

      <Box display="flex" gap={1.5} flexWrap="wrap" alignItems="center" mb={2.5}>
        <SearchField value={search} onChange={setSearch} placeholder="Search products" />
        <TextField select value={category} onChange={(e) => setCategory(e.target.value)} sx={{ minWidth: 160 }} aria-label="Category">
          <MenuItem value="all">All categories</MenuItem>
          {categories.map((c) => <MenuItem key={c} value={c}>{capitalize(c)}</MenuItem>)}
        </TextField>
        <Chip
          label={`Low stock only (${lowCount})`}
          onClick={toggleLow}
          variant={lowOnly ? "filled" : "outlined"}
          color={lowOnly ? "primary" : "default"}
          sx={{ height: 32 }}
        />
      </Box>

      {isLoading ? (
        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(240px, 1fr))" gap={2}>
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} variant="rounded" height={132} />)}
        </Box>
      ) : visible.length === 0 ? (
        <EmptyState
          title="No products match"
          description="Try a different search or clear the filters."
          action={<Button onClick={() => { setSearch(""); setCategory("all"); lowOnly && toggleLow(); }}>Clear filters</Button>}
        />
      ) : (
        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(240px, 1fr))" gap={2}>
          {visible.map((p) => <ProductCard key={p._id} product={p} onOpen={() => setSelectedId(p._id)} />)}
        </Box>
      )}

      <ProductDrawer
        product={selected}
        lowStockThreshold={LOW_STOCK}
        canManage={canManage}
        onClose={() => setSelectedId(null)}
        onEdit={() => setDialog({ mode: "edit", product: selected })}
        onDelete={() => setToDelete(selected)}
      />

      <FormDialog
        open={Boolean(dialog)}
        title={dialog?.mode === "edit" ? "Edit product" : "Add product"}
        fields={PRODUCT_FIELDS}
        initialValues={dialog?.product || {}}
        submitLabel={dialog?.mode === "edit" ? "Save changes" : "Add product"}
        onClose={() => setDialog(null)}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete "${toDelete?.name}"?`}
        description="This also removes its sales stats. This can't be undone."
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
};

export default Products;
