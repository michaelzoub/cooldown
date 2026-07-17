import { describe, expect, it } from "vitest";
import { resolveVaultRoute } from "@/lib/vault-routing";

const vault = "0x1111111111111111111111111111111111111111" as const;

describe("canonical vault routing", () => {
  it("never flashes onboarding while the mainnet lookup is loading", () => {
    expect(resolveVaultRoute({ connected: true, chainId: 143, loading: true, error: false })).toBe("checking");
  });

  it("sends an existing owner directly to the dashboard", () => {
    expect(resolveVaultRoute({ connected: true, chainId: 143, loading: false, error: false, vault })).toBe("dashboard");
  });

  it("shows onboarding only after a successful zero-vault read", () => {
    expect(resolveVaultRoute({ connected: true, chainId: 143, loading: false, error: false, vault: "0x0000000000000000000000000000000000000000" })).toBe("onboarding");
  });

  it("separates disconnected, wrong-network, and RPC-error states", () => {
    expect(resolveVaultRoute({ connected: false, loading: false, error: false })).toBe("disconnected");
    expect(resolveVaultRoute({ connected: true, chainId: 1, loading: false, error: false })).toBe("wrong-network");
    expect(resolveVaultRoute({ connected: true, chainId: 143, loading: false, error: true })).toBe("error");
  });
});
