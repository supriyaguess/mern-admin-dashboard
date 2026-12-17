import React, { useState } from "react";
import { Box, Button, IconButton, useTheme } from "@mui/material";
import { DeleteOutline, EditOutlined } from "@mui/icons-material";
import { DataGrid } from "@mui/x-data-grid";
import Header from "components/Header";
import FormDialog from "components/FormDialog";
import {
  useGetCustomersQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
} from "state/api";

const CREATE_FIELDS = [
  { name: "name", label: "Name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Password (min 8)", type: "password", required: true },
  { name: "phoneNumber", label: "Phone Number" },
  { name: "country", label: "Country" },
  { name: "city", label: "City" },
  { name: "occupation", label: "Occupation" },
];
// the password can't be changed from the edit form
const EDIT_FIELDS = CREATE_FIELDS.filter((f) => f.name !== "password");

const Customers = () => {
  const theme = useTheme();
  const { data, isLoading } = useGetCustomersQuery();
  const [createCustomer] = useCreateCustomerMutation();
  const [updateCustomer] = useUpdateCustomerMutation();
  const [deleteCustomer] = useDeleteCustomerMutation();
  // null when closed, otherwise { mode: "create" } or { mode: "edit", row }
  const [dialog, setDialog] = useState(null);

  const handleDelete = (row) => {
    if (window.confirm(`Delete customer "${row.name}"?`)) deleteCustomer(row._id);
  };


  const columns = [
    { field: "_id", headerName: "ID", flex: 0.5 },
    { field: "name", headerName: "Name", flex: 0.5 },
    { field: "email", headerName: "Email", flex: 1 },
    {
      field: "phoneNumber",
      headerName: "Phone Number",
      flex: 0.5,
      renderCell: (params) =>
        params.value
          ? params.value.replace(
              /^(\d{3})(\d{3})(\d{4})/,
              "($1)$2-$3"
            )
          : "",
    },
    { field: "country", headerName: "Country", flex: 0.4 },
    { field: "occupation", headerName: "Occupation", flex: 1 },
    { field: "role", headerName: "Role", flex: 0.5 },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <>
          <IconButton size="small" onClick={() => setDialog({ mode: "edit", row })}>
            <EditOutlined fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => handleDelete(row)}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Box m="1.5rem 2.5rem">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="CUSTOMERS" subtitle="List of Customers" />
        <Button variant="contained" onClick={() => setDialog({ mode: "create" })}>
          Add Customer
        </Button>
      </Box>

      <FormDialog
        open={Boolean(dialog)}
        title={dialog?.mode === "edit" ? "Edit Customer" : "Add Customer"}
        fields={dialog?.mode === "edit" ? EDIT_FIELDS : CREATE_FIELDS}
        initialValues={dialog?.row || {}}
        onClose={() => setDialog(null)}
        onSubmit={(values) =>
          dialog.mode === "edit"
            ? updateCustomer({ id: dialog.row._id, ...values }).unwrap()
            : createCustomer(values).unwrap()
        }
      />

      <Box
        mt="40px"
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": { border: "none" },
          "& .MuiDataGrid-cell": { borderBottom: "none" },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: theme.palette.background.alt,
            color: theme.palette.secondary[100],
            borderBottom: "none",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: theme.palette.primary.light,
          },
          "& .MuiDataGrid-footerContainer": {
            backgroundColor: theme.palette.background.alt,
            borderTop: "none",
          },
        }}
      >
        <DataGrid
          loading={isLoading || !data}
          rows={data || []}
          getRowId={(row) => row._id}
          columns={columns}
        />
      </Box>
    </Box>
  );
};

export default Customers;
