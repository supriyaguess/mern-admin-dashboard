import React, { useState } from "react";
import { Box, Button, IconButton, useTheme } from "@mui/material";
import { DeleteOutline } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { isAdminRole } from "state/authSlice";
import FormDialog from "components/FormDialog";
import { DataGrid } from "@mui/x-data-grid";
import Header from "components/Header";
import DataGridCustomerToolbar from "components/DataGridCustomerToolbar";
import {
  useGetTransactionsQuery,
  useCreateTransactionMutation,
  useDeleteTransactionMutation,
} from "state/api";

const TX_FIELDS = [
  { name: "userId", label: "User ID", required: true },
  { name: "cost", label: "Cost", type: "number", required: true },
];

const Transactions = () => {
  const theme = useTheme();

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState({});
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const canManage = isAdminRole(useSelector((s) => s.auth.user));
  const [createTransaction] = useCreateTransactionMutation();
  const [deleteTransaction] = useDeleteTransactionMutation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data, isLoading } = useGetTransactionsQuery({
    page,
    pageSize,
    sort: JSON.stringify(sort),
    search,
  });

  const columns = [
    { field: "_id", headerName: "ID", flex: 1 },
    { field: "userId", headerName: "User ID", flex: 1 },
    { field: "createdAt", headerName: "Created At", flex: 1 },
    {
      field: "products",
      headerName: "# of Products",
      flex: 0.5,
      renderCell: (params) => params.value.length,
    },
    {
      field: "cost",
      headerName: "Cost",
      flex: 0.5,
      renderCell: (params) => `$${Number(params.value).toFixed(2)}`,
    },
    ...(canManage
      ? [
          {
            field: "actions",
            headerName: "",
            flex: 0.2,
            sortable: false,
            renderCell: ({ row }) => (
              <IconButton
                size="small"
                onClick={() => window.confirm("Delete this transaction?") && deleteTransaction(row._id)}
              >
                <DeleteOutline fontSize="small" />
              </IconButton>
            ),
          },
        ]
      : []),
  ];

  return (
    <Box m="1.5rem 2.5rem">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="TRANSACTIONS" subtitle="Entire list of transactions" />
        {canManage && (
          <Button variant="contained" onClick={() => setIsDialogOpen(true)}>
            Add Transaction
          </Button>
        )}
      </Box>

      <FormDialog
        open={isDialogOpen}
        title="Add Transaction"
        fields={TX_FIELDS}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={(values) => createTransaction(values).unwrap()}
      />

      <Box
        height="80vh"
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
          loading={isLoading}
          rows={data?.transactions || []}
          getRowId={(row) => row._id}
          columns={columns}
          rowCount={data?.total || 0}
          paginationMode="server"
          sortingMode="server"
          paginationModel={{ page, pageSize }}
          onPaginationModelChange={(model) => {
            setPage(model.page);
            setPageSize(model.pageSize);
          }}
          pageSizeOptions={[20, 50, 100]}
          onSortModelChange={(newSort) => setSort(newSort[0] || {})}
          slots={{
            toolbar: DataGridCustomerToolbar,
          }}
          slotProps={{
            toolbar: {
              searchInput,
              setSearchInput,
              setSearch,
            },
          }}
        />
      </Box>
    </Box>
  );
};

export default Transactions;
