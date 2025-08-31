export function sanitizeInput(value) {
  const trimmed = value.trim();
  const safe = trimmed.replace(/[<>\/]/g, ''); // remove HTML special chars
  return safe;
}