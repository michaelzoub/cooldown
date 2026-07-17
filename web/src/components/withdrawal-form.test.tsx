// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const connected = "0x1111111111111111111111111111111111111111" as const;
const vault = "0x2222222222222222222222222222222222222222" as const;
const hash = `0x${"a".repeat(64)}` as const;
const { useVaultActionMock, publicClient } = vi.hoisted(() => ({
  useVaultActionMock: vi.fn(),
  publicClient: {
    simulateContract: vi.fn().mockResolvedValue({}),
    estimateContractGas: vi.fn().mockResolvedValue(100_000n),
    getGasPrice: vi.fn().mockResolvedValue(100n),
  },
}));

vi.mock("wagmi", () => ({
  useAccount: () => ({ address: connected, chainId: 143, isConnected: true }),
  usePublicClient: () => publicClient,
  useReadContract: () => ({ data: true, isLoading: false }),
}));
vi.mock("@/hooks/use-vault-action", () => ({ useVaultAction: useVaultActionMock }));

import { WithdrawalForm } from "@/components/withdrawal-form";

function action(overrides: Record<string, unknown> = {}) {
  return {
    run: vi.fn(),
    isPending: false,
    hash: undefined,
    phase: "idle",
    errorMessage: undefined,
    trackingWarning: undefined,
    reset: vi.fn(),
    ...overrides,
  };
}

async function openReview(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: /withdraw/i }));
  await user.click(screen.getByRole("button", { name: /continue/i }));
  await user.type(screen.getByLabelText("Amount"), "0.1");
  await user.click(screen.getByRole("button", { name: /review withdrawal/i }));
  await waitFor(() => expect(screen.getByText(/estimated maximum fee/i).parentElement).not.toHaveTextContent("Simulating"));
}

describe("withdrawal dialog", () => {
  beforeEach(() => {
    useVaultActionMock.mockReset();
    useVaultActionMock.mockReturnValue(action());
  });
  afterEach(cleanup);

  it("prefills and restores the connected wallet in one click", async () => {
    const user = userEvent.setup();
    render(<WithdrawalForm address={vault} owner={connected} balance={10n ** 18n} remainingAllowance={10n ** 18n} onConfirmed={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /withdraw/i }));
    const recipient = screen.getByLabelText("Recipient") as HTMLInputElement;
    expect(recipient).toHaveValue(connected);
    await user.clear(recipient);
    await user.type(recipient, vault);
    await user.click(screen.getByRole("button", { name: /use connected wallet/i }));
    expect(recipient).toHaveValue(connected);
  });

  it("renders the pending state and blocks duplicate confirmation", async () => {
    useVaultActionMock.mockReturnValue(action({ isPending: true, phase: "processing" }));
    const user = userEvent.setup();
    render(<WithdrawalForm address={vault} owner={connected} balance={10n ** 18n} remainingAllowance={10n ** 18n} onConfirmed={vi.fn()} />);
    await openReview(user);
    expect(screen.getByText(/waiting for five-block confirmation/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /confirm withdrawal/i })).toBeDisabled();
  });

  it("renders an actionable simulation failure", async () => {
    useVaultActionMock.mockReturnValue(action({ errorMessage: "The withdrawal is larger than the vault’s current onchain balance." }));
    const user = userEvent.setup();
    render(<WithdrawalForm address={vault} owner={connected} balance={10n ** 18n} remainingAllowance={10n ** 18n} onConfirmed={vi.fn()} />);
    await openReview(user);
    expect(screen.getByRole("alert")).toHaveTextContent("larger than the vault’s current onchain balance");
  });

  it("shows confirmation and the explorer link only after the confirmed callback", async () => {
    useVaultActionMock.mockImplementation((_address, onConfirmed) => action({ hash, run: async () => onConfirmed() }));
    const user = userEvent.setup();
    render(<WithdrawalForm address={vault} owner={connected} balance={10n ** 18n} remainingAllowance={10n ** 18n} onConfirmed={vi.fn()} />);
    await openReview(user);
    await user.click(screen.getByRole("button", { name: /confirm withdrawal/i }));
    expect(await screen.findByRole("heading", { name: /withdrawal confirmed/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view confirmed transaction/i })).toHaveAttribute("href", `https://monadscan.com/tx/${hash}`);
  });
});
