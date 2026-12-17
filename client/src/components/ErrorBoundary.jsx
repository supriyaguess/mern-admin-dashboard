import { Component } from "react";
import { Box, Button, Typography } from "@mui/material";

// Last line of defence: a render error shows a message instead of a blank page.
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("UI crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Box sx={{ minHeight: "60vh", display: "grid", placeItems: "center", textAlign: "center", p: 3 }}>
        <Box>
          <Typography variant="h5" mb={1}>Something went wrong</Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            This page failed to render. Reloading usually fixes it.
          </Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>Reload</Button>
        </Box>
      </Box>
    );
  }
}

export default ErrorBoundary;
