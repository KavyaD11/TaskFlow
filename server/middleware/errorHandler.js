export function notFound(req, res, _next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON payload." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request payload is too large." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: Object.values(err.errors).map((item) => item.message)
    });
  }
  if (err.name === "CastError") {
    const field = err.path ? ` for "${err.path}"` : "";
    return res.status(400).json({ success: false, message: `Invalid value supplied${field}.` });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with this value already exists." });
  }
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    success: false,
    message: status === 500 && process.env.NODE_ENV === "production"
      ? "An unexpected server error occurred."
      : (err.message || "Server error.")
  });
}
