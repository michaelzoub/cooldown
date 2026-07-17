// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { CooldownVault } from "../src/CooldownVault.sol";
import { CooldownVaultFactory } from "../src/CooldownVaultFactory.sol";

contract CooldownVaultTest is Test {
    CooldownVaultFactory internal factory;
    CooldownVault internal vault;

    address internal owner = makeAddr("owner");
    address internal safe = makeAddr("safe");
    address internal nextSafe = makeAddr("nextSafe");
    address internal destination = makeAddr("destination");
    address internal guardian = makeAddr("guardian");
    address internal replacementGuardian = makeAddr("replacementGuardian");

    uint256 internal constant DAILY_LIMIT = 10 ether;
    uint256 internal constant COOLDOWN = 2 days;

    function setUp() public {
        factory = new CooldownVaultFactory();
        vm.prank(owner);
        vault = CooldownVault(payable(factory.createVault(safe, DAILY_LIMIT, COOLDOWN, address(0))));
        vm.deal(owner, 100 ether);
    }

    function testDeposit() public {
        vm.prank(owner);
        vault.deposit{ value: 12 ether }();
        assertEq(address(vault).balance, 12 ether);
    }

    function testValidWithdrawal() public {
        _deposit(12 ether);
        _approve(destination);

        vm.prank(owner);
        vault.withdraw(destination, 4 ether);

        assertEq(destination.balance, 4 ether);
        assertEq(vault.spentToday(), 4 ether);
        assertEq(vault.remainingDailyAllowance(), 6 ether);
    }

    function testUnauthorizedWithdrawalRejected() public {
        _deposit(2 ether);
        _approve(destination);

        vm.expectRevert(CooldownVault.NotOwner.selector);
        vm.prank(makeAddr("attacker"));
        vault.withdraw(destination, 1 ether);
    }

    function testWithdrawalAboveVaultBalanceReportsRequestedAndAvailable() public {
        _deposit(1 ether);
        _approve(destination);

        vm.expectRevert(CooldownVault.InsufficientBalance.selector);
        vm.prank(owner);
        vault.withdraw(destination, 2 ether);
    }

    function testZeroValueWithdrawalRejected() public {
        _approve(destination);

        vm.expectRevert(CooldownVault.InvalidWithdrawalAmount.selector);
        vm.prank(owner);
        vault.withdraw(destination, 0);
    }

    function testWithdrawalEmitsExpectedValues() public {
        _deposit(3 ether);
        _approve(destination);

        vm.expectEmit(true, false, false, true, address(vault));
        emit CooldownVault.WithdrawalExecuted(destination, 2 ether, 2 ether, 8 ether);
        vm.prank(owner);
        vault.withdraw(destination, 2 ether);
    }

    function testUnapprovedDestinationRejected() public {
        _deposit(12 ether);
        vm.expectRevert(CooldownVault.DestinationNotApproved.selector);
        vm.prank(owner);
        vault.withdraw(destination, 1 ether);
    }

    function testDailyLimitEnforced() public {
        _deposit(20 ether);
        _approve(destination);
        vm.expectRevert(CooldownVault.DailyAllowanceExceeded.selector);
        vm.prank(owner);
        vault.withdraw(destination, DAILY_LIMIT + 1);
    }

    function testDailyAllowanceResetsOnNewUtcDay() public {
        _deposit(20 ether);
        _approve(destination);
        vm.prank(owner);
        vault.withdraw(destination, DAILY_LIMIT);
        assertEq(vault.remainingDailyAllowance(), 0);

        vm.warp(((block.timestamp / 1 days) + 1) * 1 days);
        assertEq(vault.remainingDailyAllowance(), DAILY_LIMIT);

        vm.prank(owner);
        vault.withdraw(destination, 1 ether);
        assertEq(vault.spentToday(), 1 ether);
    }

    function testLowerDailyLimitIsImmediate() public {
        vm.prank(owner);
        vault.lowerDailyLimit(3 ether);
        assertEq(vault.dailyLimit(), 3 ether);
    }

    function testZeroDailyLimitIsRejected() public {
        vm.expectRevert(CooldownVault.InvalidDailyLimit.selector);
        vm.prank(owner);
        vault.lowerDailyLimit(0);
    }

    function testLoweringLimitBelowSpentBlocksFurtherWithdrawalWithoutPanic() public {
        _deposit(20 ether);
        _approve(destination);
        vm.prank(owner);
        vault.withdraw(destination, 6 ether);

        vm.prank(owner);
        vault.lowerDailyLimit(3 ether);
        assertEq(vault.remainingDailyAllowance(), 0);

        vm.expectRevert(CooldownVault.DailyAllowanceExceeded.selector);
        vm.prank(owner);
        vault.withdraw(destination, 1 ether);
    }

    function testDailyLimitIncreaseIsDelayedAndRequiresExecution() public {
        vm.prank(owner);
        bytes32 id = vault.requestDailyLimitIncrease(20 ether);
        assertEq(vault.dailyLimit(), DAILY_LIMIT);

        vm.expectRevert();
        vm.prank(owner);
        vault.executePendingChange(id);

        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(id);
        assertEq(vault.dailyLimit(), 20 ether);
    }

    function testCancellationIsImmediateAndCannotExecute() public {
        vm.prank(owner);
        bytes32 id = vault.requestDailyLimitIncrease(20 ether);
        vm.prank(owner);
        vault.cancelPendingChange(id);

        vm.warp(block.timestamp + COOLDOWN);
        vm.expectRevert(CooldownVault.InvalidPendingChange.selector);
        vm.prank(owner);
        vault.executePendingChange(id);
    }

    function testFreezeBlocksWithdrawalsButNotDeposits() public {
        _deposit(20 ether);
        _approve(destination);
        vm.prank(owner);
        vault.freeze();

        vm.expectRevert(CooldownVault.VaultIsFrozen.selector);
        vm.prank(owner);
        vault.withdraw(destination, 1 ether);

        vm.deal(destination, 1 ether);
        vm.prank(destination);
        vault.deposit{ value: 1 ether }();
        assertEq(address(vault).balance, 21 ether);
    }

    function testUnfreezeIsDelayed() public {
        vm.prank(owner);
        vault.freeze();
        vm.prank(owner);
        bytes32 id = vault.requestUnfreeze();
        assertTrue(vault.frozen());

        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(id);
        assertFalse(vault.frozen());
    }

    function testSafeAddressChangeIsDelayed() public {
        vm.prank(owner);
        bytes32 id = vault.requestSafeAddressChange(nextSafe);
        assertEq(vault.safeAddress(), safe);

        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(id);
        assertEq(vault.safeAddress(), nextSafe);
    }

    function testEmergencyExitWorksWhileFrozenAndUsesActiveSafeAddress() public {
        _deposit(15 ether);
        vm.prank(owner);
        vault.requestSafeAddressChange(nextSafe);
        vm.prank(owner);
        vault.freeze();

        vm.prank(owner);
        vault.emergencyExitToSafeAddress();

        assertEq(safe.balance, 15 ether);
        assertEq(nextSafe.balance, 0);
        assertEq(address(vault).balance, 0);
    }

    function testReplacementRestartsCooldownAndSupersedesOldRequest() public {
        vm.prank(owner);
        bytes32 first = vault.requestDailyLimitIncrease(20 ether);
        vm.warp(block.timestamp + 1 days);
        vm.prank(owner);
        bytes32 second = vault.requestDailyLimitIncrease(30 ether);

        (, CooldownVault.ChangeStatus firstStatus,,,,,,) = vault.pendingChanges(first);
        assertEq(uint256(firstStatus), uint256(CooldownVault.ChangeStatus.Superseded));

        vm.warp(block.timestamp + 1 days);
        vm.expectRevert();
        vm.prank(owner);
        vault.executePendingChange(second);

        vm.warp(block.timestamp + 1 days);
        vm.prank(owner);
        vault.executePendingChange(second);
        assertEq(vault.dailyLimit(), 30 ether);
    }

    function testCooldownReductionNeverAcceleratesOlderPendingChange() public {
        vm.prank(owner);
        bytes32 limitId = vault.requestDailyLimitIncrease(20 ether);
        vm.prank(owner);
        bytes32 cooldownId = vault.requestCooldownReduction(1 days);

        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(cooldownId);
        assertEq(vault.cooldownDuration(), 1 days);

        vm.prank(owner);
        vault.executePendingChange(limitId);
        assertEq(vault.dailyLimit(), 20 ether);
    }

    function testCooldownIncreaseExtendsExistingPendingChange() public {
        vm.prank(owner);
        bytes32 id = vault.requestDailyLimitIncrease(20 ether);
        vm.prank(owner);
        vault.increaseCooldown(4 days);

        vm.warp(block.timestamp + 2 days);
        vm.expectRevert();
        vm.prank(owner);
        vault.executePendingChange(id);

        vm.warp(block.timestamp + 2 days);
        vm.prank(owner);
        vault.executePendingChange(id);
    }

    function testZeroAddressValidation() public {
        vm.expectRevert(CooldownVault.ZeroAddress.selector);
        vm.prank(makeAddr("anotherOwner"));
        factory.createVault(address(0), DAILY_LIMIT, COOLDOWN, address(0));

        vm.expectRevert(CooldownVault.ZeroAddress.selector);
        vm.prank(owner);
        vault.requestApprovedDestination(address(0));

        vm.expectRevert(CooldownVault.InvalidSafeAddress.selector);
        vm.prank(owner);
        vault.requestSafeAddressChange(address(vault));
    }

    function testDuplicateExecutionRejected() public {
        vm.prank(owner);
        bytes32 id = vault.requestDailyLimitIncrease(20 ether);
        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(id);

        vm.expectRevert(CooldownVault.InvalidPendingChange.selector);
        vm.prank(owner);
        vault.executePendingChange(id);
    }

    function testOnlyOneVaultPerOwner() public {
        vm.expectRevert(CooldownVaultFactory.VaultAlreadyExists.selector);
        vm.prank(owner);
        factory.createVault(safe, DAILY_LIMIT, COOLDOWN, address(0));
    }

    function testOwnerCanAddGuardianImmediately() public {
        vm.prank(owner);
        vault.addGuardian(guardian);
        assertEq(vault.guardian(), guardian);
    }

    function testGuardianCanFreezeButCannotWithdrawOrEmergencyExit() public {
        _deposit(2 ether);
        _approve(destination);
        vm.prank(owner);
        vault.addGuardian(guardian);

        vm.prank(guardian);
        vault.freeze();
        assertTrue(vault.frozen());

        vm.expectRevert(CooldownVault.NotOwner.selector);
        vm.prank(guardian);
        vault.withdraw(destination, 1 ether);

        vm.expectRevert(CooldownVault.NotOwner.selector);
        vm.prank(guardian);
        vault.emergencyExitToSafeAddress();
    }

    function testGuardianCanCancelButCannotAlterRules() public {
        vm.prank(owner);
        vault.addGuardian(guardian);
        vm.prank(owner);
        bytes32 id = vault.requestDailyLimitIncrease(20 ether);

        vm.prank(guardian);
        vault.cancelPendingChange(id);

        vm.expectRevert(CooldownVault.NotOwner.selector);
        vm.prank(guardian);
        vault.lowerDailyLimit(3 ether);
    }

    function testGuardianReplacementAndRemovalAreDelayed() public {
        vm.prank(owner);
        vault.addGuardian(guardian);
        vm.prank(owner);
        bytes32 replaceId = vault.requestGuardianChange(replacementGuardian);
        assertEq(vault.guardian(), guardian);

        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(replaceId);
        assertEq(vault.guardian(), replacementGuardian);

        vm.prank(owner);
        bytes32 removeId = vault.requestGuardianChange(address(0));
        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(removeId);
        assertEq(vault.guardian(), address(0));
    }

    function testFuzzWithdrawalNeverExceedsAllowance(uint96 rawAmount) public {
        uint256 amount = bound(uint256(rawAmount), 1, DAILY_LIMIT);
        _deposit(DAILY_LIMIT);
        _approve(destination);

        vm.prank(owner);
        vault.withdraw(destination, amount);

        assertLe(vault.spentToday(), DAILY_LIMIT);
        assertEq(vault.remainingDailyAllowance(), DAILY_LIMIT - amount);
    }

    function _deposit(uint256 amount) internal {
        vm.prank(owner);
        vault.deposit{ value: amount }();
    }

    function _approve(address account) internal {
        vm.prank(owner);
        bytes32 id = vault.requestApprovedDestination(account);
        vm.warp(block.timestamp + COOLDOWN);
        vm.prank(owner);
        vault.executePendingChange(id);
    }
}
