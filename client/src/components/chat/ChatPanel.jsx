import React, { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Chip, Drawer, IconButton, TextField, Tooltip, Typography, useTheme } from "@mui/material";
import { AutoAwesome, CloseRounded, ContentCopyRounded, CheckRounded, SendRounded, StopRounded, AddCommentOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { logout } from "state/authSlice";
import { streamChat } from "./streamChat";
import FormattedText from "./FormattedText";

const SUGGESTIONS = {
  "/dashboard": ["Why did revenue change vs the previous period?", "Which products are low on stock?"],
  "/sales": ["Which month had the highest revenue?"],
  "/geography": ["Which country brings the most revenue?"],
  "/orders": ["How many orders were refunded?", "Find products good for summer"],
  "/products": ["How many orders were refunded?", "Find products good for summer"],
};
const DEFAULT_SUGGESTIONS = ["Which products are low on stock?", "Which month had the highest revenue?"];
const PAGE_NAMES = { "/dashboard": "Dashboard", "/sales": "Sales", "/geography": "Geography", "/orders": "Orders", "/products": "Products" };

// the server accepts at most 2000 characters per message
const toApiMessages = (messages) =>
  messages.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard can be blocked; nothing useful to show
    }
  };
  return (
    <Tooltip title={copied ? "Copied" : "Copy"}>
      <IconButton size="small" onClick={copy} aria-label="Copy answer" sx={{ p: 0.5 }}>
        {copied ? <CheckRounded sx={{ fontSize: 14 }} /> : <ContentCopyRounded sx={{ fontSize: 14 }} />}
      </IconButton>
    </Tooltip>
  );
};

const ChatPanel = ({ open, onClose }) => {
  const { tokens } = useTheme();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const { pathname } = useLocation();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const abortRef = useRef(null);
  const endRef = useRef(null);

  // keep the newest text in view
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, status, error]);

  // cancel a running request if the panel is unmounted (e.g. on logout)
  useEffect(() => () => abortRef.current?.abort(), []);

  const appendToAnswer = (text) =>
    setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: m.content + text } : m)));

  // `history` must end with a user message
  const run = async (history) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);
    setStatus("");
    setError("");

    const fail = (message) => {
      setError(message);
      // drop the empty answer bubble if nothing was streamed
      setMessages((prev) => (prev[prev.length - 1]?.content ? prev : prev.slice(0, -1)));
    };

    try {
      await streamChat({
        messages: toApiMessages(history),
        context: { route: pathname },
        token,
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === "text") {
            setStatus("");
            appendToAnswer(event.text);
          }
          if (event.type === "status") setStatus(event.text);
          if (event.type === "error") fail(event.message);
        },
      });
    } catch (err) {
      if (err.name === "AbortError") return;
      if (err.status === 401) return dispatch(logout());
      fail(err.status ? err.message : "Couldn't reach the server. Check your connection and retry.");
    } finally {
      if (abortRef.current === controller) {
        setStreaming(false);
        setStatus("");
      }
    }
  };

  const send = (text) => {
    const content = text.trim();
    if (!content || streaming) return;
    setInput("");
    run([...messages.filter((m) => m.content), { role: "user", content }]);
  };

  const retry = () => {
    // send everything up to the last question again
    const lastUser = messages.map((m) => m.role).lastIndexOf("user");
    run(messages.slice(0, lastUser + 1));
  };

  const stop = () => abortRef.current?.abort();

  const newChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setStreaming(false);
    setStatus("");
    setError("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const suggestions = SUGGESTIONS[pathname] || DEFAULT_SUGGESTIONS;
  const lastIndex = messages.length - 1;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, background: tokens.surface, borderLeft: `1px solid ${tokens.border}`, display: "flex", flexDirection: "column" } }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" px={2} height={56} flexShrink={0} sx={{ borderBottom: `1px solid ${tokens.border}` }}>
        <Box display="flex" alignItems="center" gap={1}>
          <AutoAwesome sx={{ fontSize: 18, color: tokens.accent }} />
          <Typography variant="h5">Assistant</Typography>
          {PAGE_NAMES[pathname] && <Chip size="small" label={PAGE_NAMES[pathname]} sx={{ height: 22, color: tokens.muted, background: tokens.hover }} />}
        </Box>
        <Box>
          <Tooltip title="New chat">
            <span>
              <IconButton onClick={newChat} disabled={!messages.length} aria-label="New chat" size="small">
                <AddCommentOutlined fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <IconButton onClick={onClose} aria-label="Close assistant" size="small">
            <CloseRounded fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Box flex={1} minHeight={0} overflow="auto" px={2} py={2} display="flex" flexDirection="column" gap={1.5}>
        {!messages.length && (
          <Box my="auto" textAlign="center">
            <AutoAwesome sx={{ fontSize: 28, color: tokens.accent, mb: 1 }} />
            <Typography variant="h5" mb={0.5}>
              Ask about your store's sales, orders and products
            </Typography>
            <Typography variant="caption" sx={{ color: tokens.muted }}>
              Answers use your dashboard data, which is demo data.
            </Typography>
            <Box display="flex" flexWrap="wrap" justifyContent="center" gap={1} mt={2.5}>
              {suggestions.map((text) => (
                <Chip key={text} label={text} onClick={() => send(text)} variant="outlined" sx={{ height: "auto", py: 0.75, borderColor: tokens.border, "& .MuiChip-label": { whiteSpace: "normal", px: 1.25 } }} />
              ))}
            </Box>
          </Box>
        )}

        {messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <Box key={i} alignSelf={isUser ? "flex-end" : "flex-start"} maxWidth="88%">
              <Box
                sx={{
                  px: 1.5,
                  py: 1,
                  borderRadius: "12px",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  wordBreak: "break-word",
                  ...(isUser
                    ? { background: tokens.accent, color: tokens.onAccent, whiteSpace: "pre-wrap" }
                    : { background: tokens.hover, color: tokens.text, border: `1px solid ${tokens.border}` }),
                }}
              >
                {isUser ? m.content : m.content ? <FormattedText text={m.content} /> : <Typography variant="caption" sx={{ color: tokens.muted }}>Thinking...</Typography>}
              </Box>
              {!isUser && m.content && !(streaming && i === lastIndex) && (
                <Box mt={0.25}>
                  <CopyButton text={m.content} />
                </Box>
              )}
            </Box>
          );
        })}

        {status && (
          <Typography variant="caption" sx={{ color: tokens.muted }} role="status">
            {status}
          </Typography>
        )}

        {error && (
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={retry}>Retry</Button>} sx={{ fontSize: 13 }}>
            {error}
          </Alert>
        )}
        <div ref={endRef} />
      </Box>

      <Box px={2} py={1.5} flexShrink={0} sx={{ borderTop: `1px solid ${tokens.border}` }}>
        <Box display="flex" alignItems="flex-end" gap={1}>
          <TextField
            fullWidth
            multiline
            maxRows={5}
            placeholder="Ask a question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            inputProps={{ maxLength: 2000, "aria-label": "Message" }}
          />
          {streaming ? (
            <Tooltip title="Stop">
              <IconButton onClick={stop} aria-label="Stop" sx={{ border: `1px solid ${tokens.border}` }}>
                <StopRounded />
              </IconButton>
            </Tooltip>
          ) : (
            <Tooltip title="Send">
              <span>
                <IconButton onClick={() => send(input)} disabled={!input.trim()} aria-label="Send" sx={{ background: tokens.accent, color: tokens.onAccent, "&:hover": { background: tokens.accent, opacity: 0.9 } }}>
                  <SendRounded fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>
        <Typography variant="caption" sx={{ color: tokens.muted, display: "block", mt: 0.75 }}>
          Enter to send, Shift+Enter for a new line
        </Typography>
      </Box>
    </Drawer>
  );
};

export default ChatPanel;
