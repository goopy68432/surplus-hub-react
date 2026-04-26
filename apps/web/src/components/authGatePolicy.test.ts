import { hasStoredAuthToken, isTruthy, shouldBypassAuth } from "./authGatePolicy";

describe("authGatePolicy", () => {
  describe("isTruthy", () => {
    it("parses truthy tokens", () => {
      expect(isTruthy("1")).toBe(true);
      expect(isTruthy("true")).toBe(true);
      expect(isTruthy(" YES ")).toBe(true);
      expect(isTruthy("on")).toBe(true);
    });

    it("parses falsy tokens", () => {
      expect(isTruthy(undefined)).toBe(false);
      expect(isTruthy("0")).toBe(false);
      expect(isTruthy("false")).toBe(false);
      expect(isTruthy("off")).toBe(false);
    });
  });

  describe("shouldBypassAuth", () => {
    it("always bypasses in test env", () => {
      expect(shouldBypassAuth({ nodeEnv: "test", devBypassFlag: "0" })).toBe(true);
    });

    it("bypasses in non-test env only when flag is truthy", () => {
      expect(shouldBypassAuth({ nodeEnv: "production", devBypassFlag: "true" })).toBe(true);
      expect(shouldBypassAuth({ nodeEnv: "production", devBypassFlag: "0" })).toBe(false);
    });
  });

  describe("hasStoredAuthToken", () => {
    it("returns true when access token exists", () => {
      const storage = {
        getItem: (key: string) => (key === "access_token" ? "token-value" : null),
      };

      expect(hasStoredAuthToken(storage)).toBe(true);
    });

    it("returns true when clerk token exists", () => {
      const storage = {
        getItem: (key: string) => (key === "clerk_token" ? "clerk-value" : null),
      };

      expect(hasStoredAuthToken(storage)).toBe(true);
    });

    it("returns false when no token exists or storage fails", () => {
      const emptyStorage = { getItem: () => null };
      const brokenStorage = {
        getItem: () => {
          throw new Error("storage read failed");
        },
      };

      expect(hasStoredAuthToken(emptyStorage)).toBe(false);
      expect(hasStoredAuthToken(brokenStorage)).toBe(false);
    });
  });
});
