// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { StdInvariant } from "forge-std/StdInvariant.sol";
import { CooldownVault } from "../src/CooldownVault.sol";

contract VaultHandler is Test {
    CooldownVault public immutable vault;
    address public immutable owner;

    constructor(CooldownVault vault_, address owner_) {
        vault = vault_;
        owner = owner_;
        vm.deal(address(this), 1_000_000 ether);
    }

    function deposit(uint96 rawAmount) external {
        uint256 amount = bound(uint256(rawAmount), 0, 100 ether);
        vault.deposit{ value: amount }();
    }

    function lowerLimit(uint96 rawLimit) external {
        uint256 current = vault.dailyLimit();
        if (current <= 1) return;
        uint256 next = bound(uint256(rawLimit), 1, current - 1);
        vm.prank(owner);
        vault.lowerDailyLimit(next);
    }

    receive() external payable { }
}

contract CooldownVaultInvariantTest is StdInvariant, Test {
    CooldownVault internal vault;
    VaultHandler internal handler;
    address internal owner = makeAddr("invariantOwner");
    address internal safe = makeAddr("invariantSafe");

    function setUp() public {
        vault = new CooldownVault(owner, safe, 10 ether, 1 days, address(0));
        handler = new VaultHandler(vault, owner);
        targetContract(address(handler));
    }

    function invariantAllowanceNeverExceedsLimit() public view {
        assertLe(vault.remainingDailyAllowance(), vault.dailyLimit());
    }

    function invariantCriticalAddressesRemainFixedAndValid() public view {
        assertEq(vault.owner(), owner);
        assertTrue(vault.safeAddress() != address(0));
    }
}
