import { createConfig, http } from "wagmi";
import { monad } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const rpcUrl = process.env.NEXT_PUBLIC_MONAD_RPC_URL;
export const publicConfigurationError = rpcUrl ? undefined : "NEXT_PUBLIC_MONAD_RPC_URL is required";

if (!rpcUrl) {
  console.error("Cooldown configuration error: NEXT_PUBLIC_MONAD_RPC_URL is required.");
}

export const wagmiConfig = createConfig({
  chains: [monad],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [monad.id]: http(rpcUrl ?? "http://missing-mainnet-rpc.invalid"),
  },
  ssr: true,
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
