import React, { useMemo, useState } from "react";
import { Box, Button, IconButton, Tooltip } from "@mui/material";
import { DeleteOutline, EditOutlined } from "@mui/icons-material";
import {
  useCreateCustomerMutation,
  useDeleteCustomerMutation,
  useGetCustomersQuery,
  useUpdateCustomerMutation,
} from "state/api";
import PageHeader from "components/PageHeader";
import SearchField from "components/SearchField";
import DataTable from "components/DataTable";
import FormDialog from "components/FormDialog";
import ConfirmDialog from "components/ConfirmDialog";
import { useToast } from "components/ToastProvider";
import { formatNumber } from "utils/format";

const CREATE_FIELDS = [
  { name: "name", label: "Name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Password (min 8)", type: "password", required: true },
  { name: "phoneNumber", label: "Phone number" },
  { name: "country", label: "Country" },
  { name: "city", label: "City" },
  { name: "occupation", label: "Occupation" },
];
// the password can't be changed from the edit form
const EDIT_FIELDS = CREATE_FIELDS.filter((f) => f.name !== "password");

const formatPhone = (value) => (value ? value.replace(/^(\d{3})(\d{3})(\d{4})/, "($1) $2-$3") : "");

const Customers = () => {
  const toast = useToast();
  const { data, isLoading } = useGetCustomersQuery();
  const [createCustomer] = useCreateCustomerMutation();
  const [updateCustomer] = useUpdateCustomerMutation();
  const [deleteCustomer] = useDeleteCustomerMutation();

  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState(null); // { mode: "create" } | { mode: "edit", row }
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (data || []).filter((c) => [c.name, c.email, c.country, c.occupation].some((v) => v?.toLowerCase().includes(term)));
  }, [data, search]);

  const columns = [
    { field: "name", headerName: "Name", flex: 0.8 },
    { field: "email", headerName: "Email", flex: 1.2 },
    { field: "phoneNumber", headerName: "Phone", flex: 0.7, valueFormatter: formatPhone },
    { field: "country", headerName: "Country", flex: 0.5 },
    { field: "occupation", headerName: "Occupation", flex: 1 },
    {
      field: "actions",
      headerName: "",
      width: 96,
      sortable: false,
      renderCell: ({ row }) => (
        <>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => setDialog({ mode: "edit", row })} aria-label={`Edit ${row.name}`}>
              <EditOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" onClick={() => setToDelete(row)} aria-label={`Delete ${row.name}`}>
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  const handleSave = async (values) => {
    if (dialog.mode === "edit") {
      await updateCustomer({ id: dialog.row._id, ...values }).unwrap();
      toast.success(`Saved ${values.name}`);
    } else {
      await createCustomer(values).unwrap();
      toast.success(`Added ${values.name}`);
    }
  };

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle={data ? `${formatNumber(data.length)} customers` : "People who buy from you"}
        actions={<Button variant="contained" onClick={() => setDialog({ mode: "create" })}>Add customer</Button>}
      />

      <Box mb={2}>
        <SearchField value={search} onChange={setSearch} placeholder="Search name, email or country" width={320} />
      </Box>

      <DataTable
        loading={isLoading}
        rows={rows}
        columns={columns}
        initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
        pageSizeOptions={[25, 50, 100]}
        emptyTitle="No customers found"
        emptyDescription={search ? "Try a different search." : "Add your first customer to get started."}
      />

      <FormDialog
        open={Boolean(dialog)}
        title={dialog?.mode === "edit" ? "Edit customer" : "Add customer"}
        fields={dialog?.mode === "edit" ? EDIT_FIELDS : CREATE_FIELDS}
        initialValues={dialog?.row || {}}
        submitLabel={dialog?.mode === "edit" ? "Save changes" : "Add customer"}
        onClose={() => setDialog(null)}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name}?`}
        description="This customer will be removed permanently."
        onConfirm={async () => {
          try {
            await deleteCustomer(toDelete._id).unwrap();
            toast.success(`Deleted ${toDelete.name}`);
          } catch {
            toast.error("Couldn't delete the customer");
          }
        }}
        onClose={() => setToDelete(null)}
      />
    </>
  );
};

export default Customers;
