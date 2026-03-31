import xss from "xss";

export function xssSanitizer(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === "object") {
    sanitizeObject(req.query);
  }
  next();
}

function sanitizeObject(obj) {
  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    if (typeof value === "string") {
      obj[key] = xss(value);
    } else if (typeof value === "object" && value !== null) {
      sanitizeObject(value);
    }
  });
}

