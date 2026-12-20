import { z } from "zod";

// Zod 4 replaced Zod 3's built-in error wording with developer-style text such
// as "Invalid input: expected string, received undefined". Some of these
// messages are shown to customers and partners, so keep Zod 3's wording for the
// common cases. Messages set on a schema still take priority over this.
z.config({
  customError: (issue) => {
    if (issue.input === undefined && (issue.code === "invalid_type" || issue.code === "invalid_value")) {
      return "Required";
    }
    if (issue.code === "too_small" && issue.origin === "string") {
      return `String must contain at least ${issue.minimum} character(s)`;
    }
    if (issue.code === "too_big" && issue.origin === "string") {
      return `String must contain at most ${issue.maximum} character(s)`;
    }
    if (issue.code === "invalid_format" && issue.format === "email") return "Invalid email";
    if (issue.code === "invalid_format" && issue.format === "url") return "Invalid url";
    return undefined;
  },
});

export { z };
