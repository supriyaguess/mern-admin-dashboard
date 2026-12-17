import React, { useEffect, useState } from "react";
import { Box, Button, IconButton, Tooltip } from "@mui/material";
import { DeleteOutline } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { isAdminRole } from "state/authSlice";
import { useCreateTransactionMutation, useDeleteTransactionMutation, useGetTransactionsQuery } from "state/api";
import PageHeader from "components/PageHeader";
import SearchField from "components/SearchField";
import DataTable from "components/DataTable";
import StatusChip from "components/StatusChip";
import FormDialog from "components/FormDialog";
import ConfirmDialog from "components/ConfirmDialog";
import { useToast } from "components/ToastProvider";
import { formatCurrency, formatDate, formatNumber, shortId } from "utils/format";

const ORDER_FIELDS = [
  { name: "userId", label: "Customer ID", required: true },
  { name: "cost", label: "Amount", type: "number", required: true },
  {
    name: "status",
    label: "Status",
    options: [
      { value: "paid", label: "Paid" },
      { value: "pending", label: "Pending" },
      { value: "refunded", label: "Refunded" },
    ],
  },
  { name: "placedAt", label: "Placed on", type: "date" },
];

const mono = { fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12 };

const Orders = () => {
  const toast = useToast();
  const canManage = isAdminRole(useSelector((s) => s.auth.user));
  const [createOrder] = useCreateTransactionMutation();
  const [deleteOrder] = useDeleteTransactionMutation();

  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState([{ field: "placedAt", sort: "desc" }]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  // wait for the user to stop typing before hitting the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPaginationModel((m) => ({ ...m, page: 0 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isFetching } = useGetTransactionsQuery({
    page: paginationModel.page,
    pageSize: paginationModel.pageSize,
    sort: JSON.stringify(sortModel[0] || {}),
    search,
  });

  const columns = [
    { field: "_id", headerName: "Order", flex: 0.6, sortable: false, renderCell: ({ value }) => <span style={mono}>{shortId(value)}</span> },
    { field: "userId", headerName: "Customer", flex: 0.7, renderCell: ({ value }) => <span style={mono}>{shortId(value)}</span> },
    { field: "placedAt", headerName: "Placed", flex: 0.8, valueFormatter: (value) => formatDate(value) },
    { field: "products", headerName: "Items", flex: 0.4, sortable: false, align: "right", headerAlign: "right", valueGetter: (value) => value?.length ?? 0 },
    { field: "cost", headerName: "Amount", flex: 0.7, align: "right", headerAlign: "right", valueFormatter: (value) => formatCurrency(value) },
    { field: "status", headerName: "Status", flex: 0.6, renderCell: ({ value }) => <StatusChip status={value} /> },
    ...(canManage
      ? [{
          field: "actions",
          headerName: "",
          width: 60,
          sortable: false,
          renderCell: ({ row }) => (
            <Tooltip title="Delete order">
              <IconButton size="small" onClick={() => setToDelete(row)} aria-label={`Delete order ${shortId(row._id)}`}>
                <DeleteOutline fontSize="small" />
              </IconButton>
            </Tooltip>
          ),
        }]
      : []),
  ];

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle={data ? `${formatNumber(data.total)} orders` : "All orders"}
        actions={canManage && <Button variant="contained" onClick={() => setIsAddOpen(true)}>Add order</Button>}
      />

      <Box mb={2}>
        <SearchField value={searchInput} onChange={setSearchInput} placeholder="Search by customer or status" width={300} />
      </Box>

      <DataTable
        loading={isFetching}
        rows={data?.transactions || []}
        columns={columns}
        rowCount={data?.total || 0}
        paginationMode="server"
        sortingMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        onSortModelChange={setSortModel}
        pageSizeOptions={[25, 50, 100]}
        emptyTitle="No orders found"
        emptyDescription={search ? "Try a different search." : undefined}
      />

      <FormDialog
        open={isAddOpen}
        title="Add order"
        fields={ORDER_FIELDS}
        initialValues={{ status: "paid", placedAt: new Date().toISOString().slice(0, 10) }}
        submitLabel="Add order"
        onClose={() => setIsAddOpen(false)}
        onSubmit={async (values) => {
          await createOrder(values).unwrap();
          toast.success("Order added");
        }}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete order ${shortId(toDelete?._id)}?`}
        description={toDelete ? `${formatCurrency(toDelete.cost)} · ${formatDate(toDelete.placedAt)}. This can't be undone.` : undefined}
        onConfirm={async () => {
          try {
            await deleteOrder(toDelete._id).unwrap();
            toast.success("Order deleted");
          } catch {
            toast.error("Couldn't delete the order");
          }
        }}
        onClose={() => setToDelete(null)}
      />
    </>
  );
};

export default Orders;
