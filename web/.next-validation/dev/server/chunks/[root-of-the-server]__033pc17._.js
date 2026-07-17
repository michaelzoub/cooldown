module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[project]/src/lib/contracts.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cooldownFactoryAbi",
    ()=>cooldownFactoryAbi,
    "cooldownVaultAbi",
    ()=>cooldownVaultAbi,
    "factoryAddress",
    ()=>factoryAddress,
    "monadExplorerUrl",
    ()=>monadExplorerUrl,
    "transactionConfirmations",
    ()=>transactionConfirmations
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$isAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/address/isAddress.js [app-route] (ecmascript)");
;
const factoryAddress = (()=>{
    const value = ("TURBOPACK compile-time value", "0xCDf52B3d77C8067e23d0C9032e9720973995b04d");
    return value && (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$isAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isAddress"])(value) ? value : undefined;
})();
const cooldownFactoryAbi = [
    {
        type: "function",
        name: "createVault",
        stateMutability: "payable",
        inputs: [
            {
                name: "safeAddress",
                type: "address"
            },
            {
                name: "dailyLimit",
                type: "uint256"
            },
            {
                name: "cooldownDuration",
                type: "uint256"
            }
        ],
        outputs: [
            {
                name: "vault",
                type: "address"
            }
        ]
    },
    {
        type: "function",
        name: "vaultOf",
        stateMutability: "view",
        inputs: [
            {
                name: "owner",
                type: "address"
            }
        ],
        outputs: [
            {
                name: "vault",
                type: "address"
            }
        ]
    },
    {
        type: "event",
        name: "VaultCreated",
        inputs: [
            {
                name: "owner",
                type: "address",
                indexed: true
            },
            {
                name: "vault",
                type: "address",
                indexed: true
            },
            {
                name: "safeAddress",
                type: "address",
                indexed: true
            },
            {
                name: "dailyLimit",
                type: "uint256",
                indexed: false
            },
            {
                name: "cooldownDuration",
                type: "uint256",
                indexed: false
            }
        ]
    }
];
const cooldownVaultAbi = [
    ...[
        [
            "NotOwner",
            []
        ],
        [
            "ZeroAddress",
            []
        ],
        [
            "InvalidDailyLimit",
            []
        ],
        [
            "InvalidCooldown",
            []
        ],
        [
            "InvalidSafeAddress",
            []
        ],
        [
            "VaultIsFrozen",
            []
        ],
        [
            "VaultIsNotFrozen",
            []
        ],
        [
            "DestinationNotApproved",
            []
        ],
        [
            "DestinationAlreadyApproved",
            []
        ],
        [
            "DailyAllowanceExceeded",
            []
        ],
        [
            "InvalidWithdrawalAmount",
            []
        ],
        [
            "InsufficientBalance",
            [
                [
                    "requested",
                    "uint256"
                ],
                [
                    "available",
                    "uint256"
                ]
            ]
        ],
        [
            "InvalidPendingChange",
            []
        ],
        [
            "ChangeNotReady",
            [
                [
                    "executeAfter",
                    "uint256"
                ]
            ]
        ],
        [
            "NothingToWithdraw",
            []
        ]
    ].map(([name, rawInputs])=>({
            type: "error",
            name: name,
            inputs: rawInputs.map(([inputName, type])=>({
                    name: inputName,
                    type
                }))
        })),
    ...[
        [
            "owner",
            "address"
        ],
        [
            "safeAddress",
            "address"
        ],
        [
            "dailyLimit",
            "uint256"
        ],
        [
            "spentToday",
            "uint256"
        ],
        [
            "currentDayEpoch",
            "uint256"
        ],
        [
            "cooldownDuration",
            "uint256"
        ],
        [
            "frozen",
            "bool"
        ],
        [
            "remainingDailyAllowance",
            "uint256"
        ],
        [
            "changeCount",
            "uint256"
        ]
    ].map(([name, output])=>({
            type: "function",
            name,
            stateMutability: "view",
            inputs: [],
            outputs: [
                {
                    name: "",
                    type: output
                }
            ]
        })),
    {
        type: "function",
        name: "approvedDestination",
        stateMutability: "view",
        inputs: [
            {
                name: "destination",
                type: "address"
            }
        ],
        outputs: [
            {
                name: "approved",
                type: "bool"
            }
        ]
    },
    {
        type: "function",
        name: "changeIds",
        stateMutability: "view",
        inputs: [
            {
                name: "index",
                type: "uint256"
            }
        ],
        outputs: [
            {
                name: "",
                type: "bytes32"
            }
        ]
    },
    {
        type: "function",
        name: "pendingChanges",
        stateMutability: "view",
        inputs: [
            {
                name: "changeId",
                type: "bytes32"
            }
        ],
        outputs: [
            {
                name: "changeType",
                type: "uint8"
            },
            {
                name: "status",
                type: "uint8"
            },
            {
                name: "key",
                type: "bytes32"
            },
            {
                name: "requestedAt",
                type: "uint64"
            },
            {
                name: "executeAfter",
                type: "uint64"
            },
            {
                name: "requestCooldown",
                type: "uint64"
            },
            {
                name: "uintValue",
                type: "uint256"
            },
            {
                name: "addressValue",
                type: "address"
            }
        ]
    },
    ...[
        "timeUntilExecutable",
        "effectiveExecuteAfter"
    ].map((name)=>({
            type: "function",
            name,
            stateMutability: "view",
            inputs: [
                {
                    name: "changeId",
                    type: "bytes32"
                }
            ],
            outputs: [
                {
                    name: "",
                    type: "uint256"
                }
            ]
        })),
    {
        type: "function",
        name: "deposit",
        stateMutability: "payable",
        inputs: [],
        outputs: []
    },
    {
        type: "function",
        name: "withdraw",
        stateMutability: "nonpayable",
        inputs: [
            {
                name: "destination",
                type: "address"
            },
            {
                name: "amount",
                type: "uint256"
            }
        ],
        outputs: []
    },
    ...[
        "emergencyExitToSafeAddress",
        "freeze"
    ].map((name)=>({
            type: "function",
            name,
            stateMutability: "nonpayable",
            inputs: [],
            outputs: []
        })),
    ...[
        [
            "lowerDailyLimit",
            "newLimit",
            "uint256"
        ],
        [
            "increaseCooldown",
            "newDuration",
            "uint256"
        ],
        [
            "removeApprovedDestination",
            "destination",
            "address"
        ],
        [
            "cancelPendingChange",
            "changeId",
            "bytes32"
        ],
        [
            "requestDailyLimitIncrease",
            "newLimit",
            "uint256"
        ],
        [
            "requestCooldownReduction",
            "newDuration",
            "uint256"
        ],
        [
            "requestApprovedDestination",
            "destination",
            "address"
        ],
        [
            "requestSafeAddressChange",
            "newSafeAddress",
            "address"
        ],
        [
            "executePendingChange",
            "changeId",
            "bytes32"
        ]
    ].map(([name, inputName, inputType])=>({
            type: "function",
            name,
            stateMutability: "nonpayable",
            inputs: [
                {
                    name: inputName,
                    type: inputType
                }
            ],
            outputs: name.startsWith("request") ? [
                {
                    name: "",
                    type: "bytes32"
                }
            ] : []
        })),
    {
        type: "function",
        name: "requestUnfreeze",
        stateMutability: "nonpayable",
        inputs: [],
        outputs: [
            {
                name: "",
                type: "bytes32"
            }
        ]
    },
    {
        type: "event",
        name: "Deposited",
        inputs: [
            {
                name: "depositor",
                type: "address",
                indexed: true
            },
            {
                name: "amount",
                type: "uint256",
                indexed: false
            },
            {
                name: "balance",
                type: "uint256",
                indexed: false
            }
        ]
    },
    {
        type: "event",
        name: "WithdrawalExecuted",
        inputs: [
            {
                name: "destination",
                type: "address",
                indexed: true
            },
            {
                name: "amount",
                type: "uint256",
                indexed: false
            },
            {
                name: "spentToday",
                type: "uint256",
                indexed: false
            },
            {
                name: "remainingAllowance",
                type: "uint256",
                indexed: false
            }
        ]
    },
    {
        type: "event",
        name: "EmergencyExit",
        inputs: [
            {
                name: "safeAddress",
                type: "address",
                indexed: true
            },
            {
                name: "amount",
                type: "uint256",
                indexed: false
            }
        ]
    },
    ...[
        [
            "DailyLimitLowered",
            [
                [
                    "previousLimit",
                    "uint256",
                    false
                ],
                [
                    "newLimit",
                    "uint256",
                    false
                ]
            ]
        ],
        [
            "CooldownIncreased",
            [
                [
                    "previousDuration",
                    "uint256",
                    false
                ],
                [
                    "newDuration",
                    "uint256",
                    false
                ]
            ]
        ],
        [
            "DestinationRemoved",
            [
                [
                    "destination",
                    "address",
                    true
                ]
            ]
        ],
        [
            "VaultFrozen",
            []
        ],
        [
            "ChangeCancelled",
            [
                [
                    "changeId",
                    "bytes32",
                    true
                ]
            ]
        ]
    ].map(([name, rawInputs])=>({
            type: "event",
            name: name,
            inputs: rawInputs.map(([inputName, type, indexed])=>({
                    name: inputName,
                    type: type,
                    indexed: indexed
                }))
        })),
    {
        type: "event",
        name: "ChangeRequested",
        inputs: [
            {
                name: "changeId",
                type: "bytes32",
                indexed: true
            },
            {
                name: "key",
                type: "bytes32",
                indexed: true
            },
            {
                name: "changeType",
                type: "uint8",
                indexed: true
            },
            {
                name: "executeAfter",
                type: "uint256",
                indexed: false
            },
            {
                name: "uintValue",
                type: "uint256",
                indexed: false
            },
            {
                name: "addressValue",
                type: "address",
                indexed: false
            }
        ]
    },
    {
        type: "event",
        name: "ChangeExecuted",
        inputs: [
            {
                name: "changeId",
                type: "bytes32",
                indexed: true
            },
            {
                name: "changeType",
                type: "uint8",
                indexed: true
            }
        ]
    },
    {
        type: "event",
        name: "PendingChangeSuperseded",
        inputs: [
            {
                name: "previousChangeId",
                type: "bytes32",
                indexed: true
            },
            {
                name: "newChangeId",
                type: "bytes32",
                indexed: true
            }
        ]
    }
];
const monadExplorerUrl = "https://monadscan.com";
const transactionConfirmations = 5;
}),
"[project]/src/lib/server/config.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MONAD_MAINNET_CHAIN_ID",
    ()=>MONAD_MAINNET_CHAIN_ID,
    "getMonadClient",
    ()=>getMonadClient,
    "getServerConfig",
    ()=>getServerConfig
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/address/getAddress.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$clients$2f$transports$2f$http$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/clients/transports/http.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$clients$2f$createPublicClient$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/clients/createPublicClient.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$chains$2f$definitions$2f$monad$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/chains/definitions/monad.js [app-route] (ecmascript)");
;
;
;
const MONAD_MAINNET_CHAIN_ID = 143;
function required(name) {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(`Missing required production configuration: ${name}`);
    return value;
}
function getServerConfig() {
    const rpcUrl = required("NEXT_PUBLIC_MONAD_RPC_URL");
    const factoryAddress = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(required("NEXT_PUBLIC_FACTORY_ADDRESS"));
    const factoryDeploymentBlock = BigInt(required("MONAD_FACTORY_DEPLOYMENT_BLOCK"));
    const confirmationThreshold = Number(process.env.MONAD_CONFIRMATION_THRESHOLD ?? "5");
    const logBlockRange = BigInt(process.env.MONAD_LOG_BLOCK_RANGE ?? "100");
    if (!Number.isInteger(confirmationThreshold) || confirmationThreshold < 2) {
        throw new Error("MONAD_CONFIRMATION_THRESHOLD must be an integer of at least 2");
    }
    if (logBlockRange < 1n || logBlockRange > 10_000n) {
        throw new Error("MONAD_LOG_BLOCK_RANGE must be between 1 and 10000 blocks");
    }
    return {
        rpcUrl,
        factoryAddress,
        factoryDeploymentBlock,
        confirmationThreshold,
        logBlockRange,
        webhookSigningSecret: required("WEBHOOK_SIGNING_SECRET"),
        reconciliationSecret: required("RECONCILIATION_SECRET")
    };
}
function getMonadClient(config = getServerConfig()) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$clients$2f$createPublicClient$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createPublicClient"])({
        chain: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$chains$2f$definitions$2f$monad$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["monad"],
        transport: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$clients$2f$transports$2f$http$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["http"])(config.rpcUrl)
    });
}
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/net [external] (net, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),
"[externals]/tls [external] (tls, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/perf_hooks [external] (perf_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("perf_hooks", () => require("perf_hooks"));

module.exports = mod;
}),
"[project]/src/lib/server/db.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getDatabase",
    ()=>getDatabase
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$postgres$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/postgres/src/index.js [app-route] (ecmascript)");
;
;
let client;
function getDatabase() {
    const databaseUrl = process.env.DATABASE_URL?.trim();
    if (!databaseUrl) throw new Error("Missing required production configuration: DATABASE_URL");
    client ??= (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$postgres$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"])(databaseUrl, {
        max: 5,
        idle_timeout: 20,
        connect_timeout: 10,
        prepare: false
    });
    return client;
}
}),
"[project]/src/lib/chain-event-keys.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "chainEventKey",
    ()=>chainEventKey,
    "missingCanonicalEvents",
    ()=>missingCanonicalEvents
]);
function chainEventKey(event) {
    return `${event.transactionHash.toLowerCase()}:${event.logIndex}`;
}
function missingCanonicalEvents(stored, canonicalKeys) {
    const keys = new Set(canonicalKeys);
    return stored.filter((event)=>!keys.has(chainEventKey(event)));
}
}),
"[project]/src/lib/server/chain-repository.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getSyncCursor",
    ()=>getSyncCursor,
    "listVaultAddresses",
    ()=>listVaultAddresses,
    "listVaultEvents",
    ()=>listVaultEvents,
    "markMissingEventsReorged",
    ()=>markMissingEventsReorged,
    "setSyncCursor",
    ()=>setSyncCursor,
    "upsertChainEvent",
    ()=>upsertChainEvent,
    "upsertVault",
    ()=>upsertVault
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/db.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$chain$2d$event$2d$keys$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/chain-event-keys.ts [app-route] (ecmascript)");
;
;
;
async function upsertVault(input) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    await sql`
    INSERT INTO cooldown_vaults (chain_id, factory_address, owner_address, vault_address, discovered_block)
    VALUES (${input.chainId}, ${input.factoryAddress.toLowerCase()}, ${input.owner.toLowerCase()}, ${input.vault.toLowerCase()}, ${input.blockNumber?.toString() ?? null})
    ON CONFLICT (chain_id, factory_address, owner_address) DO UPDATE SET
      vault_address = EXCLUDED.vault_address,
      discovered_block = COALESCE(EXCLUDED.discovered_block, cooldown_vaults.discovered_block),
      last_verified_at = now()
  `;
}
async function upsertChainEvent(event) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    await sql.begin(async (tx)=>{
        await tx`
      INSERT INTO cooldown_transactions (
        chain_id, transaction_hash, block_number, block_hash, status, sender, recipient,
        nonce, replacement_hash, confirmation_count, confirmation_state
      ) VALUES (
        ${event.chainId}, ${event.transactionHash.toLowerCase()}, ${event.blockNumber?.toString() ?? null},
        ${event.blockHash?.toLowerCase() ?? null}, ${event.status}, ${event.sender?.toLowerCase() ?? null},
        ${event.recipient?.toLowerCase() ?? null}, ${event.nonce?.toString() ?? null},
        ${event.replacementHash?.toLowerCase() ?? null}, ${event.confirmationCount}, ${event.confirmationState}
      )
      ON CONFLICT (chain_id, transaction_hash) DO UPDATE SET
        block_number = EXCLUDED.block_number,
        block_hash = EXCLUDED.block_hash,
        status = EXCLUDED.status,
        sender = COALESCE(EXCLUDED.sender, cooldown_transactions.sender),
        recipient = COALESCE(EXCLUDED.recipient, cooldown_transactions.recipient),
        nonce = COALESCE(EXCLUDED.nonce, cooldown_transactions.nonce),
        replacement_hash = COALESCE(EXCLUDED.replacement_hash, cooldown_transactions.replacement_hash),
        confirmation_count = EXCLUDED.confirmation_count,
        confirmation_state = EXCLUDED.confirmation_state,
        updated_at = now()
    `;
        await tx`
      INSERT INTO cooldown_chain_events (
        chain_id, contract_address, transaction_hash, log_index, event_type, block_number,
        block_hash, status, sender, recipient, value_wei, token, vault_address,
        block_timestamp, confirmation_count, confirmation_state, canonical, raw_event
      ) VALUES (
        ${event.chainId}, ${event.contractAddress.toLowerCase()}, ${event.transactionHash.toLowerCase()},
        ${event.logIndex}, ${event.eventType}, ${event.blockNumber?.toString() ?? null},
        ${event.blockHash?.toLowerCase() ?? null}, ${event.status}, ${event.sender?.toLowerCase() ?? null},
        ${event.recipient?.toLowerCase() ?? null}, ${event.valueWei?.toString() ?? null}, ${event.token},
        ${event.vaultAddress?.toLowerCase() ?? null}, ${event.blockTimestamp?.toISOString() ?? null},
        ${event.confirmationCount}, ${event.confirmationState}, ${event.canonical},
        ${sql.json(event.rawEvent)}
      )
      ON CONFLICT (chain_id, transaction_hash, log_index, event_type) DO UPDATE SET
        block_number = EXCLUDED.block_number,
        block_hash = EXCLUDED.block_hash,
        status = EXCLUDED.status,
        sender = COALESCE(EXCLUDED.sender, cooldown_chain_events.sender),
        recipient = COALESCE(EXCLUDED.recipient, cooldown_chain_events.recipient),
        value_wei = COALESCE(EXCLUDED.value_wei, cooldown_chain_events.value_wei),
        vault_address = COALESCE(EXCLUDED.vault_address, cooldown_chain_events.vault_address),
        block_timestamp = COALESCE(EXCLUDED.block_timestamp, cooldown_chain_events.block_timestamp),
        confirmation_count = EXCLUDED.confirmation_count,
        confirmation_state = EXCLUDED.confirmation_state,
        canonical = EXCLUDED.canonical,
        raw_event = EXCLUDED.raw_event,
        updated_at = now()
    `;
    });
}
async function listVaultAddresses(chainId, factoryAddress) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    const rows = await sql`
    SELECT vault_address FROM cooldown_vaults
    WHERE chain_id = ${chainId} AND factory_address = ${factoryAddress.toLowerCase()}
  `;
    return rows.map((row)=>row.vault_address);
}
async function listVaultEvents(chainId, vaultAddress, limit = 100) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    return sql`
    SELECT chain_id, contract_address, transaction_hash, log_index, event_type, block_number,
      block_hash, status, sender, recipient, value_wei, token, vault_address,
      block_timestamp, confirmation_count, confirmation_state, canonical, raw_event
    FROM cooldown_chain_events
    WHERE chain_id = ${chainId} AND vault_address = ${vaultAddress.toLowerCase()} AND canonical = true
    ORDER BY block_number DESC NULLS LAST, log_index DESC
    LIMIT ${Math.min(Math.max(limit, 1), 250)}
  `;
}
async function getSyncCursor(chainId, factoryAddress) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    const rows = await sql`
    SELECT last_scanned_block FROM cooldown_chain_sync_state
    WHERE chain_id = ${chainId} AND factory_address = ${factoryAddress.toLowerCase()}
  `;
    return rows[0] ? BigInt(rows[0].last_scanned_block) : undefined;
}
async function setSyncCursor(chainId, factoryAddress, blockNumber, blockHash) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    await sql`
    INSERT INTO cooldown_chain_sync_state (chain_id, factory_address, last_scanned_block, last_scanned_hash)
    VALUES (${chainId}, ${factoryAddress.toLowerCase()}, ${blockNumber.toString()}, ${blockHash.toLowerCase()})
    ON CONFLICT (chain_id, factory_address) DO UPDATE SET
      last_scanned_block = EXCLUDED.last_scanned_block,
      last_scanned_hash = EXCLUDED.last_scanned_hash,
      updated_at = now()
  `;
}
async function markMissingEventsReorged(chainId, fromBlock, toBlock, canonicalKeys) {
    const sql = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDatabase"])();
    const rows = await sql`
    SELECT transaction_hash, log_index, event_type FROM cooldown_chain_events
    WHERE chain_id = ${chainId} AND block_number BETWEEN ${fromBlock.toString()} AND ${toBlock.toString()} AND canonical = true AND log_index >= 0
  `;
    const missing = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$chain$2d$event$2d$keys$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["missingCanonicalEvents"])(rows.map((row)=>({
            ...row,
            transactionHash: row.transaction_hash,
            logIndex: row.log_index
        })), canonicalKeys);
    for (const row of missing){
        await sql`
      UPDATE cooldown_chain_events SET canonical = false, status = 'reorged', confirmation_state = 'pending', updated_at = now()
      WHERE chain_id = ${chainId} AND transaction_hash = ${row.transaction_hash} AND log_index = ${row.log_index} AND event_type = ${row.event_type}
    `;
    }
}
}),
"[project]/src/lib/server/chain-ingestion.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ingestCanonicalLog",
    ()=>ingestCanonicalLog,
    "ingestWebhook",
    ()=>ingestWebhook,
    "parseWebhookPayload",
    ()=>parseWebhookPayload,
    "verifyWebhookSignature",
    ()=>verifyWebhookSignature
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$abi$2f$decodeEventLog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/abi/decodeEventLog.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/address/getAddress.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$isAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/address/isAddress.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$hash$2f$isHash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/hash/isHash.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$contracts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/contracts.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/config.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$repository$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/chain-repository.ts [app-route] (ecmascript)");
;
;
;
;
;
;
;
const transactionState = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].enum([
    "pending",
    "success",
    "failed",
    "replaced"
]);
const webhookEventSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    type: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].literal("monad.transaction"),
    event: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
        chainId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].literal(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"]),
        transactionHash: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().refine(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$hash$2f$isHash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isHash"], "Invalid transaction hash"),
        logIndex: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().int().min(-1),
        eventType: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1).max(80),
        status: transactionState,
        replacementHash: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().refine(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$hash$2f$isHash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isHash"], "Invalid replacement hash").optional(),
        sender: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().refine(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$isAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isAddress"], "Invalid sender").optional(),
        nonce: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().regex(/^\d+$/).optional()
    }).superRefine((event, ctx)=>{
        if (event.status === "replaced" && (!event.replacementHash || !event.sender || event.nonce === undefined)) {
            ctx.addIssue({
                code: "custom",
                message: "Replaced transactions require replacementHash, sender, and nonce"
            });
        }
        if ((event.status === "failed" || event.status === "pending" || event.status === "replaced") && event.logIndex !== -1) {
            ctx.addIssue({
                code: "custom",
                message: "Transaction state events must use logIndex -1"
            });
        }
    })
});
function jsonSafe(value) {
    return JSON.parse(JSON.stringify(value, (_, item)=>typeof item === "bigint" ? item.toString() : item));
}
function verifyWebhookSignature(rawBody, signature, secret) {
    if (!signature?.startsWith("sha256=")) return false;
    const supplied = Buffer.from(signature.slice(7), "hex");
    const expected = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHmac"])("sha256", secret).update(rawBody).digest();
    return supplied.length === expected.length && (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["timingSafeEqual"])(supplied, expected);
}
function parseWebhookPayload(rawBody) {
    let json;
    try {
        json = JSON.parse(rawBody);
    } catch  {
        throw new Error("Malformed webhook JSON");
    }
    return webhookEventSchema.parse(json);
}
function decodeLog(log) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$abi$2f$decodeEventLog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["decodeEventLog"])({
        abi: [
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$contracts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cooldownFactoryAbi"],
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$contracts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cooldownVaultAbi"]
        ],
        data: log.data,
        topics: log.topics,
        strict: true
    });
}
function eventFields(eventName, args, contractAddress) {
    let recipient;
    let valueWei;
    let vaultAddress = contractAddress;
    if (eventName === "VaultCreated") {
        recipient = args.owner;
        vaultAddress = args.vault;
    } else if (eventName === "Deposited") {
        recipient = contractAddress;
        valueWei = args.amount;
    } else if (eventName === "WithdrawalExecuted") {
        recipient = args.destination;
        valueWei = args.amount;
    } else if (eventName === "EmergencyExit") {
        recipient = args.safeAddress;
        valueWei = args.amount;
    }
    return {
        recipient,
        valueWei,
        vaultAddress
    };
}
async function ingestCanonicalLog(log, client, config) {
    if (log.blockNumber === null || log.blockHash === null || log.transactionHash === null || log.logIndex === null) {
        throw new Error("Cannot ingest an unmined log");
    }
    const decoded = decodeLog(log);
    const args = decoded.args;
    const [transaction, receipt, block, latestBlock] = await Promise.all([
        client.getTransaction({
            hash: log.transactionHash
        }),
        client.getTransactionReceipt({
            hash: log.transactionHash
        }),
        client.getBlock({
            blockHash: log.blockHash
        }),
        client.getBlockNumber()
    ]);
    const confirmations = Math.max(0, Number(latestBlock - log.blockNumber + 1n));
    const confirmationState = confirmations >= config.confirmationThreshold ? "final" : "confirmed";
    const fields = eventFields(decoded.eventName, args, (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(log.address));
    const record = {
        chainId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"],
        contractAddress: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(log.address),
        transactionHash: log.transactionHash,
        logIndex: log.logIndex,
        eventType: decoded.eventName,
        blockNumber: log.blockNumber,
        blockHash: log.blockHash,
        status: receipt.status === "success" ? "success" : "failed",
        sender: transaction.from,
        recipient: fields.recipient ?? transaction.to ?? undefined,
        valueWei: fields.valueWei,
        token: "native:MON",
        vaultAddress: fields.vaultAddress,
        blockTimestamp: new Date(Number(block.timestamp) * 1000),
        confirmationCount: confirmations,
        confirmationState,
        canonical: true,
        rawEvent: jsonSafe({
            eventName: decoded.eventName,
            args,
            topics: log.topics,
            data: log.data
        }),
        nonce: BigInt(transaction.nonce)
    };
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$repository$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["upsertChainEvent"])(record);
    if (decoded.eventName === "VaultCreated") {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$repository$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["upsertVault"])({
            chainId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"],
            factoryAddress: config.factoryAddress,
            owner: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(args.owner),
            vault: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(args.vault),
            blockNumber: log.blockNumber
        });
    }
    console.info("chain_event_ingested", {
        chainId: record.chainId,
        transactionHash: record.transactionHash,
        logIndex: record.logIndex,
        eventType: record.eventType,
        confirmationState: record.confirmationState
    });
    return record;
}
async function ingestWebhook(payload, client = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getMonadClient"])(), config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getServerConfig"])()) {
    const event = payload.event;
    const hash = event.transactionHash;
    if (event.status === "replaced") {
        const replacement = await client.getTransaction({
            hash: event.replacementHash
        });
        if (replacement.from.toLowerCase() !== event.sender?.toLowerCase() || replacement.nonce.toString() !== event.nonce) {
            throw new Error("Replacement transaction does not match sender and nonce");
        }
        const record = {
            chainId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"],
            contractAddress: config.factoryAddress,
            transactionHash: hash,
            logIndex: -1,
            eventType: event.eventType,
            status: "replaced",
            sender: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(event.sender),
            replacementHash: event.replacementHash,
            nonce: BigInt(event.nonce),
            token: "native:MON",
            confirmationCount: 0,
            confirmationState: "pending",
            canonical: false,
            rawEvent: jsonSafe(event)
        };
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$repository$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["upsertChainEvent"])(record);
        return record;
    }
    const receipt = await client.getTransactionReceipt({
        hash
    }).catch(()=>undefined);
    if (!receipt) {
        if (event.status !== "pending") throw new Error("RPC has no receipt for the claimed transaction state");
        const transaction = await client.getTransaction({
            hash
        });
        const record = {
            chainId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"],
            contractAddress: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(transaction.to ?? config.factoryAddress),
            transactionHash: hash,
            logIndex: -1,
            eventType: event.eventType,
            status: "pending",
            sender: transaction.from,
            recipient: transaction.to ?? undefined,
            nonce: BigInt(transaction.nonce),
            token: "native:MON",
            confirmationCount: 0,
            confirmationState: "pending",
            canonical: true,
            rawEvent: jsonSafe(event)
        };
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$repository$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["upsertChainEvent"])(record);
        return record;
    }
    if (receipt.status === "reverted") {
        if (event.status !== "failed") throw new Error("Webhook status conflicts with the onchain receipt");
        const [transaction, block, latestBlock] = await Promise.all([
            client.getTransaction({
                hash
            }),
            client.getBlock({
                blockHash: receipt.blockHash
            }),
            client.getBlockNumber()
        ]);
        const confirmations = Math.max(0, Number(latestBlock - receipt.blockNumber + 1n));
        const record = {
            chainId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"],
            contractAddress: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(transaction.to ?? config.factoryAddress),
            transactionHash: hash,
            logIndex: -1,
            eventType: event.eventType,
            blockNumber: receipt.blockNumber,
            blockHash: receipt.blockHash,
            status: "failed",
            sender: transaction.from,
            recipient: transaction.to ?? undefined,
            nonce: BigInt(transaction.nonce),
            token: "native:MON",
            blockTimestamp: new Date(Number(block.timestamp) * 1000),
            confirmationCount: confirmations,
            confirmationState: confirmations >= config.confirmationThreshold ? "final" : "confirmed",
            canonical: true,
            rawEvent: jsonSafe(event)
        };
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$repository$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["upsertChainEvent"])(record);
        return record;
    }
    const log = receipt.logs.find((candidate)=>candidate.logIndex === event.logIndex);
    if (!log) throw new Error("Webhook log index is not present in the transaction receipt");
    const decoded = decodeLog(log);
    if (decoded.eventName !== event.eventType) throw new Error("Webhook event type does not match the receipt log");
    return ingestCanonicalLog(log, client, config);
}
}),
"[project]/src/app/api/transactions/receipt/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/address/getAddress.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$hash$2f$isHash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/viem/_esm/utils/hash/isHash.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$contracts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/contracts.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$ingestion$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/chain-ingestion.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/config.ts [app-route] (ecmascript)");
;
;
;
;
;
const runtime = "nodejs";
async function POST(request) {
    try {
        const body = await request.json();
        if (!body.transactionHash || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$hash$2f$isHash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isHash"])(body.transactionHash)) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Valid transactionHash required"
        }, {
            status: 400
        });
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getServerConfig"])();
        const client = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getMonadClient"])(config);
        if (await client.getChainId() !== __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MONAD_MAINNET_CHAIN_ID"]) throw new Error("RPC is not Monad mainnet");
        const receipt = await client.getTransactionReceipt({
            hash: body.transactionHash
        });
        if (receipt.status !== "success") return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            tracked: false,
            status: "failed"
        }, {
            status: 409
        });
        let ingested = 0;
        for (const log of receipt.logs){
            const logAddress = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$viem$2f$_esm$2f$utils$2f$address$2f$getAddress$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAddress"])(log.address);
            let tracked = logAddress === config.factoryAddress;
            if (!tracked) {
                try {
                    const owner = await client.readContract({
                        address: logAddress,
                        abi: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$contracts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cooldownVaultAbi"],
                        functionName: "owner"
                    });
                    const canonicalVault = await client.readContract({
                        address: config.factoryAddress,
                        abi: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$contracts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cooldownFactoryAbi"],
                        functionName: "vaultOf",
                        args: [
                            owner
                        ]
                    });
                    tracked = canonicalVault.toLowerCase() === logAddress.toLowerCase();
                } catch  {
                    tracked = false;
                }
            }
            if (!tracked) continue;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$chain$2d$ingestion$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ingestCanonicalLog"])(log, client, config);
            ingested += 1;
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            tracked: true,
            transactionHash: body.transactionHash,
            events: ingested
        });
    } catch (error) {
        console.error("receipt_tracking_failed", {
            error
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Receipt could not be tracked"
        }, {
            status: 503
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__033pc17._.js.map