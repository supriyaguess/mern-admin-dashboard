import React, { useState } from "react";
import {
  Box,
  Card,
  CardActions,
  CardContent,
  Collapse,
  Button,
  Typography,
  Rating,
  useTheme,
  useMediaQuery,
} from "@mui/material";

import Header from "components/Header";
import FormDialog from "components/FormDialog";
import { useSelector } from "react-redux";
import { isAdminRole } from "state/authSlice";
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} from "state/api";

const PRODUCT_FIELDS = [
  { name: "name", label: "Name", required: true },
  { name: "category", label: "Category", required: true },
  { name: "price", label: "Price", type: "number", required: true },
  { name: "rating", label: "Rating (0-5)", type: "number" },
  { name: "supply", label: "Supply", type: "number" },
  { name: "description", label: "Description", multiline: true },
];

const Product = ({
  _id,
  name,
  description,
  price,
  rating,
  category,
  supply,
  stat,
  canManage,
  onEdit,
  onDelete,
}) => {
  const theme = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card
      sx={{
        backgroundImage: "none",
        backgroundColor: theme.palette.background.alt,
        borderRadius: "0.55rem",
      }}
    >
      <CardContent>
        <Typography
          sx={{ fontSize: 14 }}
          color={theme.palette.secondary.main}
          gutterBottom
        >
          {category}
        </Typography>

        <Typography variant="h5" component="div">
          {name}
        </Typography>

        <Typography sx={{ mb: "1.5rem" }} color={theme.palette.secondary.light}>
          ${Number(price).toFixed(2)}
        </Typography>

        <Rating value={rating} readOnly />
        <Typography variant="body2">{description}</Typography>
      </CardContent>

      <CardActions>
        <Button
          variant="contained"
          size="small"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          See More
        </Button>
        {canManage && (
          <>
            <Button size="small" onClick={onEdit}>Edit</Button>
            <Button size="small" color="error" onClick={onDelete}>Delete</Button>
          </>
        )}
      </CardActions>

      <Collapse
        in={isExpanded}
        timeout="auto"
        unmountOnExit
        sx={{ color: theme.palette.neutral?.[300] }}
      >
        <CardContent>
          <Typography>ID: {_id}</Typography>
          <Typography>Supply Left: {supply}</Typography>
          <Typography>
            Yearly Sales This Year: {stat?.[0]?.yearlySalesTotal}
          </Typography>
          <Typography>
            Yearly Units Sold This Year: {stat?.[0]?.yearlyTotalSoldUnits}
          </Typography>
        </CardContent>
      </Collapse>
    </Card>
  );
};

const Products = () => {
  const { data, isLoading } = useGetProductsQuery();
  const canManage = isAdminRole(useSelector((s) => s.auth.user));
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const [dialog, setDialog] = useState(null);
  const isNonMobile = useMediaQuery("(min-width: 1000px)");

  return (
    <Box m="1.5rem 2.5rem">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="PRODUCTS" subtitle="See your list of products." />
        {canManage && (
          <Button variant="contained" onClick={() => setDialog({ mode: "create" })}>
            Add Product
          </Button>
        )}
      </Box>

      <FormDialog
        open={Boolean(dialog)}
        title={dialog?.mode === "edit" ? "Edit Product" : "Add Product"}
        fields={PRODUCT_FIELDS}
        initialValues={dialog?.row || {}}
        onClose={() => setDialog(null)}
        onSubmit={(values) =>
          dialog.mode === "edit"
            ? updateProduct({ id: dialog.row._id, ...values }).unwrap()
            : createProduct(values).unwrap()
        }
      />

      {data && !isLoading ? (
        <Box
          mt="20px"
          display="grid"
          gridTemplateColumns="repeat(4, minmax(0, 1fr))"
          justifyContent="space-between"
          rowGap="20px"
          columnGap="1.33%"
          sx={{
            "& > div": {
              gridColumn: isNonMobile ? undefined : "span 4",
            },
          }}
        >
          {data.map((product) => (
            <Product
              key={product._id}
              {...product}
              canManage={canManage}
              onEdit={() => setDialog({ mode: "edit", row: product })}
              onDelete={() =>
                window.confirm(`Delete "${product.name}"?`) && deleteProduct(product._id)
              }
            />
          ))}
        </Box>
      ) : (
        <>Loading...</>
      )}
    </Box>
  );
};

export default Products;
