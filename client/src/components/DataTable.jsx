import React from "react";
import { Box, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import EmptyState from "components/EmptyState";

// DataGrid with the app's table styling: light header, hairline rows, hover, right-aligned numbers.
const DataTable = ({ emptyTitle, emptyDescription, height = "calc(100vh - 290px)", sx, ...props }) => {
  const { tokens } = useTheme();

  return (
    <Box
      sx={{
        height,
        minHeight: 320,
        background: tokens.surface,
        border: `1px solid ${tokens.border}`,
        borderRadius: "10px",
        overflow: "hidden",
        "& .MuiDataGrid-root": { border: 0, fontSize: 13 },
        "& .MuiDataGrid-columnHeaders": { background: "transparent", borderBottom: `1px solid ${tokens.border}` },
        "& .MuiDataGrid-columnHeader": { background: "transparent" },
        "& .MuiDataGrid-columnHeaderTitle": {
          fontSize: 11.5,
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.03em",
          color: tokens.muted,
        },
        "& .MuiDataGrid-cell": { borderColor: tokens.border, display: "flex", alignItems: "center" },
        "& .MuiDataGrid-row:hover": { background: tokens.hover },
        "& .MuiDataGrid-footerContainer": { borderColor: tokens.border },
        "& .MuiDataGrid-columnSeparator": { display: "none" },
        "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": { outline: "none" },
        "& .MuiDataGrid-cell:focus-visible": { outline: `2px solid ${tokens.accent}`, outlineOffset: -2 },
        ...sx,
      }}
    >
      <DataGrid
        getRowId={(row) => row._id}
        rowHeight={48}
        columnHeaderHeight={44}
        disableRowSelectionOnClick
        disableColumnMenu
        hideFooterSelectedRowCount
        slots={{
          noRowsOverlay: () => <EmptyState title={emptyTitle || "No results"} description={emptyDescription} />,
        }}
        slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
        {...props}
      />
    </Box>
  );
};

export default DataTable;
