// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Address } from "@openzeppelin/contracts/utils/Address.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title CooldownVault
/// @notice A self-custodial native MON vault whose protections are immediate to strengthen
///         and delayed to weaken.
contract CooldownVault is ReentrancyGuard {
    using Address for address payable;

    enum ChangeType {
        DailyLimitIncrease,
        CooldownReduction,
        DestinationApproval,
        SafeAddressChange,
        Unfreeze,
        GuardianChange
    }

    enum ChangeStatus {
        None,
        Pending,
        Cancelled,
        Executed,
        Superseded
    }

    struct PendingChange {
        ChangeType changeType;
        ChangeStatus status;
        bytes32 key;
        uint64 requestedAt;
        uint64 executeAfter;
        uint64 requestCooldown;
        uint256 uintValue;
        address addressValue;
    }

    error NotOwner();
    error ZeroAddress();
    error InvalidDailyLimit();
    error InvalidCooldown();
    error InvalidSafeAddress();
    error VaultIsFrozen();
    error VaultIsNotFrozen();
    error DestinationNotApproved();
    error DestinationAlreadyApproved();
    error DailyAllowanceExceeded();
    error InvalidWithdrawalAmount();
    /// @dev Kept parameterless to preserve the deployed selector 0xf4d678b8.
    error InsufficientBalance();
    error InvalidPendingChange();
    error ChangeNotReady(uint256 executeAfter);
    error NothingToWithdraw();
    error InvalidGuardian();
    error GuardianAlreadySet();

    event Deposited(address indexed depositor, uint256 amount, uint256 balance);
    event WithdrawalExecuted(
        address indexed destination, uint256 amount, uint256 spentToday, uint256 remainingAllowance
    );
    event EmergencyExit(address indexed safeAddress, uint256 amount);
    event DailyLimitLowered(uint256 previousLimit, uint256 newLimit);
    event CooldownIncreased(uint256 previousDuration, uint256 newDuration);
    event DestinationRemoved(address indexed destination);
    event VaultFrozen();
    event GuardianAdded(address indexed guardian);
    event GuardianChanged(address indexed previousGuardian, address indexed newGuardian);
    event ChangeRequested(
        bytes32 indexed changeId,
        bytes32 indexed key,
        ChangeType indexed changeType,
        uint256 executeAfter,
        uint256 uintValue,
        address addressValue
    );
    event ChangeCancelled(bytes32 indexed changeId);
    event ChangeExecuted(bytes32 indexed changeId, ChangeType indexed changeType);
    event PendingChangeSuperseded(bytes32 indexed previousChangeId, bytes32 indexed newChangeId);

    bytes32 public constant DAILY_LIMIT_KEY = keccak256("COOLDOWN_DAILY_LIMIT");
    bytes32 public constant COOLDOWN_KEY = keccak256("COOLDOWN_DURATION");
    bytes32 public constant SAFE_ADDRESS_KEY = keccak256("COOLDOWN_SAFE_ADDRESS");
    bytes32 public constant UNFREEZE_KEY = keccak256("COOLDOWN_UNFREEZE");
    bytes32 public constant GUARDIAN_KEY = keccak256("COOLDOWN_GUARDIAN");

    address public immutable owner;
    address public safeAddress;
    address public guardian;
    uint256 public dailyLimit;
    uint256 public spentToday;
    uint256 public currentDayEpoch;
    uint256 public cooldownDuration;
    bool public frozen;

    mapping(address destination => bool approved) public approvedDestination;
    mapping(bytes32 changeId => PendingChange change) public pendingChanges;
    mapping(bytes32 key => bytes32 changeId) public activeChangeForKey;
    bytes32[] public changeIds;
    uint256 private _nextChangeNonce;

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyOwnerOrGuardian() {
        if (msg.sender != owner && msg.sender != guardian) revert NotOwner();
        _;
    }

    constructor(
        address owner_,
        address safeAddress_,
        uint256 initialDailyLimit,
        uint256 initialCooldownDuration,
        address initialGuardian
    ) payable {
        if (owner_ == address(0) || safeAddress_ == address(0)) {
            revert ZeroAddress();
        }
        if (safeAddress_ == address(this)) revert InvalidSafeAddress();
        if (initialGuardian == owner_ || initialGuardian == address(this)) {
            revert InvalidGuardian();
        }
        if (initialDailyLimit == 0) revert InvalidDailyLimit();
        if (initialCooldownDuration == 0 || initialCooldownDuration > type(uint64).max) {
            revert InvalidCooldown();
        }

        owner = owner_;
        safeAddress = safeAddress_;
        dailyLimit = initialDailyLimit;
        cooldownDuration = initialCooldownDuration;
        guardian = initialGuardian;
        currentDayEpoch = block.timestamp / 1 days;

        if (msg.value > 0) emit Deposited(owner_, msg.value, msg.value);
    }

    receive() external payable {
        emit Deposited(msg.sender, msg.value, address(this).balance);
    }

    function deposit() external payable {
        emit Deposited(msg.sender, msg.value, address(this).balance);
    }

    function withdraw(address destination, uint256 amount) external onlyOwner nonReentrant {
        if (frozen) revert VaultIsFrozen();
        if (!approvedDestination[destination]) revert DestinationNotApproved();
        if (amount == 0) revert InvalidWithdrawalAmount();
        uint256 availableBalance = address(this).balance;
        if (amount > availableBalance) revert InsufficientBalance();

        _syncDay();
        if (spentToday >= dailyLimit || amount > dailyLimit - spentToday) {
            revert DailyAllowanceExceeded();
        }

        spentToday += amount;
        payable(destination).sendValue(amount);

        emit WithdrawalExecuted(destination, amount, spentToday, dailyLimit - spentToday);
    }

    function emergencyExitToSafeAddress() external onlyOwner nonReentrant {
        uint256 amount = address(this).balance;
        if (amount == 0) revert NothingToWithdraw();

        address activeSafeAddress = safeAddress;
        payable(activeSafeAddress).sendValue(amount);
        emit EmergencyExit(activeSafeAddress, amount);
    }

    function lowerDailyLimit(uint256 newLimit) external onlyOwner {
        uint256 previousLimit = dailyLimit;
        if (newLimit == 0 || newLimit >= previousLimit) revert InvalidDailyLimit();
        dailyLimit = newLimit;
        emit DailyLimitLowered(previousLimit, newLimit);
    }

    function increaseCooldown(uint256 newDuration) external onlyOwner {
        uint256 previousDuration = cooldownDuration;
        if (newDuration <= previousDuration || newDuration > type(uint64).max) {
            revert InvalidCooldown();
        }
        cooldownDuration = newDuration;
        emit CooldownIncreased(previousDuration, newDuration);
    }

    function removeApprovedDestination(address destination) external onlyOwner {
        if (!approvedDestination[destination]) revert DestinationNotApproved();
        approvedDestination[destination] = false;
        emit DestinationRemoved(destination);
    }

    function freeze() external onlyOwnerOrGuardian {
        if (frozen) revert VaultIsFrozen();
        frozen = true;
        emit VaultFrozen();
    }

    function cancelPendingChange(bytes32 changeId) external onlyOwnerOrGuardian {
        PendingChange storage change = pendingChanges[changeId];
        if (change.status != ChangeStatus.Pending) revert InvalidPendingChange();

        change.status = ChangeStatus.Cancelled;
        if (activeChangeForKey[change.key] == changeId) delete activeChangeForKey[change.key];
        emit ChangeCancelled(changeId);
    }

    function requestDailyLimitIncrease(uint256 newLimit) external onlyOwner returns (bytes32) {
        if (newLimit <= dailyLimit) revert InvalidDailyLimit();
        return _request(ChangeType.DailyLimitIncrease, DAILY_LIMIT_KEY, newLimit, address(0));
    }

    function requestCooldownReduction(uint256 newDuration) external onlyOwner returns (bytes32) {
        if (newDuration == 0 || newDuration >= cooldownDuration) revert InvalidCooldown();
        return _request(ChangeType.CooldownReduction, COOLDOWN_KEY, newDuration, address(0));
    }

    function requestApprovedDestination(address destination) external onlyOwner returns (bytes32) {
        if (destination == address(0)) revert ZeroAddress();
        if (approvedDestination[destination]) revert DestinationAlreadyApproved();
        return _request(ChangeType.DestinationApproval, destinationKey(destination), 0, destination);
    }

    function requestSafeAddressChange(address newSafeAddress) external onlyOwner returns (bytes32) {
        if (newSafeAddress == address(0)) revert ZeroAddress();
        if (newSafeAddress == address(this)) revert InvalidSafeAddress();
        if (newSafeAddress == safeAddress) revert InvalidPendingChange();
        return _request(ChangeType.SafeAddressChange, SAFE_ADDRESS_KEY, 0, newSafeAddress);
    }

    function requestUnfreeze() external onlyOwner returns (bytes32) {
        if (!frozen) revert VaultIsNotFrozen();
        return _request(ChangeType.Unfreeze, UNFREEZE_KEY, 0, address(0));
    }

    /// @notice Adds the first guardian immediately. Replacing or removing one is delayed.
    function addGuardian(address newGuardian) external onlyOwner {
        if (guardian != address(0)) revert GuardianAlreadySet();
        _validateGuardian(newGuardian);
        guardian = newGuardian;
        emit GuardianAdded(newGuardian);
    }

    function requestGuardianChange(address newGuardian) external onlyOwner returns (bytes32) {
        if (guardian == address(0) || newGuardian == guardian) revert InvalidGuardian();
        if (newGuardian != address(0)) _validateGuardian(newGuardian);
        return _request(ChangeType.GuardianChange, GUARDIAN_KEY, 0, newGuardian);
    }

    function executePendingChange(bytes32 changeId) external onlyOwner {
        PendingChange storage change = pendingChanges[changeId];
        if (change.status != ChangeStatus.Pending || activeChangeForKey[change.key] != changeId) {
            revert InvalidPendingChange();
        }

        uint256 readyAt = _effectiveExecuteAfter(change);
        if (block.timestamp < readyAt) revert ChangeNotReady(readyAt);

        change.status = ChangeStatus.Executed;
        delete activeChangeForKey[change.key];

        if (change.changeType == ChangeType.DailyLimitIncrease) {
            dailyLimit = change.uintValue;
        } else if (change.changeType == ChangeType.CooldownReduction) {
            cooldownDuration = change.uintValue;
        } else if (change.changeType == ChangeType.DestinationApproval) {
            approvedDestination[change.addressValue] = true;
        } else if (change.changeType == ChangeType.SafeAddressChange) {
            safeAddress = change.addressValue;
        } else if (change.changeType == ChangeType.Unfreeze) {
            frozen = false;
        } else if (change.changeType == ChangeType.GuardianChange) {
            address previousGuardian = guardian;
            guardian = change.addressValue;
            emit GuardianChanged(previousGuardian, change.addressValue);
        }

        emit ChangeExecuted(changeId, change.changeType);
    }

    function remainingDailyAllowance() public view returns (uint256) {
        if (block.timestamp / 1 days != currentDayEpoch) return dailyLimit;
        if (spentToday >= dailyLimit) return 0;
        return dailyLimit - spentToday;
    }

    function timeUntilExecutable(bytes32 changeId) external view returns (uint256) {
        PendingChange storage change = pendingChanges[changeId];
        if (change.status != ChangeStatus.Pending) return 0;
        uint256 readyAt = _effectiveExecuteAfter(change);
        return readyAt > block.timestamp ? readyAt - block.timestamp : 0;
    }

    function effectiveExecuteAfter(bytes32 changeId) external view returns (uint256) {
        PendingChange storage change = pendingChanges[changeId];
        if (change.status != ChangeStatus.Pending) return 0;
        return _effectiveExecuteAfter(change);
    }

    function changeCount() external view returns (uint256) {
        return changeIds.length;
    }

    function destinationKey(address destination) public pure returns (bytes32) {
        return keccak256(abi.encode("COOLDOWN_DESTINATION", destination));
    }

    function _request(ChangeType changeType, bytes32 key, uint256 uintValue, address addressValue)
        internal
        returns (bytes32 changeId)
    {
        uint256 requestCooldown = cooldownDuration;
        if (requestCooldown > type(uint64).max) revert InvalidCooldown();

        changeId = keccak256(abi.encode(address(this), block.chainid, key, ++_nextChangeNonce));
        bytes32 previousId = activeChangeForKey[key];
        if (previousId != bytes32(0)) {
            PendingChange storage previous = pendingChanges[previousId];
            if (previous.status == ChangeStatus.Pending) {
                previous.status = ChangeStatus.Superseded;
                emit PendingChangeSuperseded(previousId, changeId);
            }
        }

        uint64 requestedAt = uint64(block.timestamp);
        uint64 executeAfter = uint64(block.timestamp + requestCooldown);
        pendingChanges[changeId] = PendingChange({
            changeType: changeType,
            status: ChangeStatus.Pending,
            key: key,
            requestedAt: requestedAt,
            executeAfter: executeAfter,
            requestCooldown: uint64(requestCooldown),
            uintValue: uintValue,
            addressValue: addressValue
        });
        activeChangeForKey[key] = changeId;
        changeIds.push(changeId);

        emit ChangeRequested(changeId, key, changeType, executeAfter, uintValue, addressValue);
    }

    function _effectiveExecuteAfter(PendingChange storage change) internal view returns (uint256) {
        uint256 saferCooldown =
            cooldownDuration > change.requestCooldown ? cooldownDuration : change.requestCooldown;
        return uint256(change.requestedAt) + saferCooldown;
    }

    function _validateGuardian(address newGuardian) internal view {
        if (newGuardian == address(0) || newGuardian == owner || newGuardian == address(this)) {
            revert InvalidGuardian();
        }
    }

    function _syncDay() internal {
        uint256 dayEpoch = block.timestamp / 1 days;
        if (dayEpoch != currentDayEpoch) {
            currentDayEpoch = dayEpoch;
            spentToday = 0;
        }
    }
}
