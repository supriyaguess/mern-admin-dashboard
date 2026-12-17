import React, { useEffect, useState } from "react";
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField,
} from "@mui/material";

// builds a readable message from an RTK Query unwrap() error
export const getErrorMessage = (err) => {
  if (err?.status === "FETCH_ERROR") return "Can't reach the server. Check your connection and try again.";
  return (
    err?.data?.errors?.map((e) => `${e.field}: ${e.message}`).join(", ") ||
    err?.data?.message ||
    "Something went wrong"
  );
};

// Shared add/edit dialog. `fields` is [{ name, label, type, required, multiline, options }].
// `options` ([{ value, label }]) turns a field into a select.
// `onSubmit(values)` must return a promise; a rejection is shown inside the dialog.
const FormDialog = ({ open, title, fields, initialValues = {}, submitLabel = "Save", onSubmit, onClose }) => {
  const [values, setValues] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // reset the form every time the dialog opens
  useEffect(() => {
    if (open) {
      setValues(initialValues);
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: "1rem", pt: "1rem !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          {fields.map(({ name, label, type = "text", required, multiline, options }) => (
            <TextField
              key={name}
              name={name}
              label={label}
              type={type}
              select={Boolean(options)}
              required={required}
              multiline={multiline}
              minRows={multiline ? 3 : undefined}
              value={values[name] ?? ""}
              onChange={(e) => setValues({ ...values, [name]: e.target.value })}
              slotProps={type === "date" || type === "datetime-local" ? { inputLabel: { shrink: true } } : undefined}
            >
              {options?.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </TextField>
          ))}
        </DialogContent>
        <DialogActions sx={{ p: "0 1.5rem 1rem" }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving..." : submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default FormDialog;
