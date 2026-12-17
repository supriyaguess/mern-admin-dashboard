const errorHandler = (err, req, res, next) => {
  console.error("Error:", err.stack || err);

  // duplicate key (e.g. email already exists)
  if (err.code === 11000) {
    return res.status(409).json({ message: "Duplicate value (already exists)" });
  }

  res.status(err.status || 500).json({
    message: err.status ? err.message : "Something went wrong",
  });
};

export default errorHandler;
