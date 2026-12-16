export function normalizePhone(value: string) {
  return value.replace(/[\s.()-]/g, "");
}

export function isValidPhone(value: string) {
  return /^(?:0|\+84)\d{9,10}$/.test(value);
}
