import { describe, expect, it } from "vitest";
import { classifyAuthFailure, isUnconfirmedSignupResult } from "@/lib/auth-feedback";

describe("Safe authentication failure classification", () => {
  it("does not distinguish existing accounts from generic signup failures", () => {
    expect(classifyAuthFailure({ code: "user_already_exists" })).toBe("unknown");
    expect(classifyAuthFailure({ code: "unexpected_failure" })).toBe("unknown");
  });
  it("recognizes an obscured signup response without treating it as successful registration", () => {
    expect(isUnconfirmedSignupResult({ identities: [] })).toBe(true);
    expect(isUnconfirmedSignupResult({ identities: [{}] })).toBe(false);
  });
  it("classifies connection failures without revealing internal error data", () => {
    expect(classifyAuthFailure(new TypeError("Failed to fetch"))).toBe("network");
  });
  it("recognizes weak passwords", () => {
    expect(classifyAuthFailure({ code: "weak_password" })).toBe("weak-password");
  });
  it("does not distinguish bad credentials from an unconfirmed account", () => {
    expect(classifyAuthFailure({ code: "invalid_credentials" })).toBe("credentials");
    expect(classifyAuthFailure({ code: "email_not_confirmed" })).toBe("credentials");
  });
});