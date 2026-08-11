export function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err.name === "ZodError") {
    return res.status(400).json({ error: "Validation failed", details: err.errors });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "Email already registered" });
  }
  res.status(err.status || 500).json({ error: err.message || "Server error" });
}
