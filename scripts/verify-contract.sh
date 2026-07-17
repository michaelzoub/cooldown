#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <contract-address> <source-path:ContractName>" >&2
  exit 1
fi

: "${ETHERSCAN_API_KEY:?Set ETHERSCAN_API_KEY for Monadscan verification}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR/contracts"

forge verify-contract "$1" "$2" \
  --chain 143 \
  --verifier etherscan \
  --etherscan-api-key "$ETHERSCAN_API_KEY" \
  --watch
