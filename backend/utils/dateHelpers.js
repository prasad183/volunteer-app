const IST_OFFSET_MINUTES = 330; // UTC+5:30

export const toISTISOString = (value) => {
  if (!value) {
    return value;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const istDate = new Date(date.getTime() + IST_OFFSET_MINUTES * 60000);
  const base = istDate.toISOString().replace('Z', '');
  return `${base}+05:30`;
};

export const formatDocumentDates = (document) => {
  if (!document || typeof document !== "object") {
    return document;
  }

  const formatted = Array.isArray(document) ? [] : {};

  Object.entries(document).forEach(([key, value]) => {
    if (value instanceof Date || (typeof value === "string" && !Number.isNaN(Date.parse(value)))) {
      formatted[key] = toISTISOString(value);
      return;
    }

    if (Array.isArray(value)) {
      formatted[key] = value.map((item) => formatDocumentDates(item));
      return;
    }

    if (value && typeof value === "object") {
      formatted[key] = formatDocumentDates(value);
      return;
    }

    formatted[key] = value;
  });

  return formatted;
};

