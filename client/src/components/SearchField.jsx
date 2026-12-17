import React from "react";
import { InputAdornment, TextField } from "@mui/material";
import { SearchRounded } from "@mui/icons-material";

const SearchField = ({ value, onChange, placeholder = "Search", width = 260 }) => (
  <TextField
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    sx={{ width }}
    slotProps={{
      input: {
        startAdornment: (
          <InputAdornment position="start">
            <SearchRounded sx={{ fontSize: 18 }} />
          </InputAdornment>
        ),
      },
      htmlInput: { "aria-label": placeholder },
    }}
  />
);

export default SearchField;
