import { isAddress, type Address } from "viem";

export const factoryAddress = (() => {
  const value = process.env.NEXT_PUBLIC_FACTORY_ADDRESS;
  return value && isAddress(value) ? (value as Address) : undefined;
})();

export const cooldownFactoryAbi = [
  {
    type: "function",
    name: "createVault",
    stateMutability: "payable",
    inputs: [
      { name: "safeAddress", type: "address" },
      { name: "dailyLimit", type: "uint256" },
      { name: "cooldownDuration", type: "uint256" },
      { name: "guardian", type: "address" },
    ],
    outputs: [{ name: "vault", type: "address" }],
  },
  {
    type: "function",
    name: "vaultOf",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "vault", type: "address" }],
  },
  {
    type: "function",
    name: "factoryVersion",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "event",
    name: "VaultCreated",
    inputs: [
      { name: "owner", type: "address", indexed: true },
      { name: "vault", type: "address", indexed: true },
      { name: "safeAddress", type: "address", indexed: true },
      { name: "dailyLimit", type: "uint256", indexed: false },
      { name: "cooldownDuration", type: "uint256", indexed: false },
    ],
  },
] as const;

export const cooldownVaultAbi = [
  ...[
    ["NotOwner", []],
    ["ZeroAddress", []],
    ["InvalidDailyLimit", []],
    ["InvalidCooldown", []],
    ["InvalidSafeAddress", []],
    ["VaultIsFrozen", []],
    ["VaultIsNotFrozen", []],
    ["DestinationNotApproved", []],
    ["DestinationAlreadyApproved", []],
    ["DailyAllowanceExceeded", []],
    ["InvalidWithdrawalAmount", []],
    ["InsufficientBalance", []],
    ["InvalidPendingChange", []],
    ["ChangeNotReady", [["executeAfter", "uint256"]]],
    ["NothingToWithdraw", []],
    ["InvalidGuardian", []],
    ["GuardianAlreadySet", []],
  ].map(([name, rawInputs]) => ({
    type: "error" as const,
    name: name as string,
    inputs: (rawInputs as string[][]).map(([inputName, type]) => ({ name: inputName, type })),
  })),
  ...[
    ["owner", "address"],
    ["safeAddress", "address"],
    ["guardian", "address"],
    ["dailyLimit", "uint256"],
    ["spentToday", "uint256"],
    ["currentDayEpoch", "uint256"],
    ["cooldownDuration", "uint256"],
    ["frozen", "bool"],
    ["remainingDailyAllowance", "uint256"],
    ["changeCount", "uint256"],
  ].map(([name, output]) => ({
    type: "function" as const,
    name,
    stateMutability: "view" as const,
    inputs: [],
    outputs: [{ name: "", type: output }],
  })),
  {
    type: "function",
    name: "approvedDestination",
    stateMutability: "view",
    inputs: [{ name: "destination", type: "address" }],
    outputs: [{ name: "approved", type: "bool" }],
  },
  {
    type: "function",
    name: "changeIds",
    stateMutability: "view",
    inputs: [{ name: "index", type: "uint256" }],
    outputs: [{ name: "", type: "bytes32" }],
  },
  {
    type: "function",
    name: "pendingChanges",
    stateMutability: "view",
    inputs: [{ name: "changeId", type: "bytes32" }],
    outputs: [
      { name: "changeType", type: "uint8" },
      { name: "status", type: "uint8" },
      { name: "key", type: "bytes32" },
      { name: "requestedAt", type: "uint64" },
      { name: "executeAfter", type: "uint64" },
      { name: "requestCooldown", type: "uint64" },
      { name: "uintValue", type: "uint256" },
      { name: "addressValue", type: "address" },
    ],
  },
  ...["timeUntilExecutable", "effectiveExecuteAfter"].map((name) => ({
    type: "function" as const,
    name,
    stateMutability: "view" as const,
    inputs: [{ name: "changeId", type: "bytes32" }],
    outputs: [{ name: "", type: "uint256" }],
  })),
  {
    type: "function",
    name: "deposit",
    stateMutability: "payable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "withdraw",
    stateMutability: "nonpayable",
    inputs: [
      { name: "destination", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },
  ...[
    "emergencyExitToSafeAddress",
    "freeze",
  ].map((name) => ({
    type: "function" as const,
    name,
    stateMutability: "nonpayable" as const,
    inputs: [],
    outputs: [],
  })),
  ...[
    ["lowerDailyLimit", "newLimit", "uint256"],
    ["increaseCooldown", "newDuration", "uint256"],
    ["removeApprovedDestination", "destination", "address"],
    ["cancelPendingChange", "changeId", "bytes32"],
    ["requestDailyLimitIncrease", "newLimit", "uint256"],
    ["requestCooldownReduction", "newDuration", "uint256"],
    ["requestApprovedDestination", "destination", "address"],
    ["requestSafeAddressChange", "newSafeAddress", "address"],
    ["executePendingChange", "changeId", "bytes32"],
    ["requestGuardianChange", "newGuardian", "address"],
    ["addGuardian", "newGuardian", "address"],
  ].map(([name, inputName, inputType]) => ({
    type: "function" as const,
    name,
    stateMutability: "nonpayable" as const,
    inputs: [{ name: inputName, type: inputType }],
    outputs: name.startsWith("request") ? [{ name: "", type: "bytes32" }] : [],
  })),
  {
    type: "function",
    name: "requestUnfreeze",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [{ name: "", type: "bytes32" }],
  },
  {
    type: "event",
    name: "Deposited",
    inputs: [
      { name: "depositor", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "balance", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "WithdrawalExecuted",
    inputs: [
      { name: "destination", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "spentToday", type: "uint256", indexed: false },
      { name: "remainingAllowance", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "EmergencyExit",
    inputs: [
      { name: "safeAddress", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  ...[
    ["DailyLimitLowered", [["previousLimit", "uint256", false], ["newLimit", "uint256", false]]],
    ["CooldownIncreased", [["previousDuration", "uint256", false], ["newDuration", "uint256", false]]],
    ["DestinationRemoved", [["destination", "address", true]]],
    ["VaultFrozen", []],
    ["GuardianAdded", [["guardian", "address", true]]],
    ["GuardianChanged", [["previousGuardian", "address", true], ["newGuardian", "address", true]]],
    ["ChangeCancelled", [["changeId", "bytes32", true]]],
  ].map(([name, rawInputs]) => ({
    type: "event" as const,
    name: name as string,
    inputs: (rawInputs as (string | boolean)[][]).map(([inputName, type, indexed]) => ({
      name: inputName as string,
      type: type as string,
      indexed: indexed as boolean,
    })),
  })),
  {
    type: "event",
    name: "ChangeRequested",
    inputs: [
      { name: "changeId", type: "bytes32", indexed: true },
      { name: "key", type: "bytes32", indexed: true },
      { name: "changeType", type: "uint8", indexed: true },
      { name: "executeAfter", type: "uint256", indexed: false },
      { name: "uintValue", type: "uint256", indexed: false },
      { name: "addressValue", type: "address", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ChangeExecuted",
    inputs: [
      { name: "changeId", type: "bytes32", indexed: true },
      { name: "changeType", type: "uint8", indexed: true },
    ],
  },
  {
    type: "event",
    name: "PendingChangeSuperseded",
    inputs: [
      { name: "previousChangeId", type: "bytes32", indexed: true },
      { name: "newChangeId", type: "bytes32", indexed: true },
    ],
  },
] as const;

export const monadExplorerUrl = "https://monadscan.com";
export const transactionConfirmations = 5;
