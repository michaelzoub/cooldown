// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { CooldownVault } from "./CooldownVault.sol";

/// @title CooldownVaultFactory
/// @notice Deploys exactly one Cooldown vault for each owner address.
contract CooldownVaultFactory {
    error VaultAlreadyExists();

    uint256 public constant FACTORY_VERSION = 2;

    event VaultCreated(
        address indexed owner,
        address indexed vault,
        address indexed safeAddress,
        uint256 dailyLimit,
        uint256 cooldownDuration
    );

    mapping(address owner => address vault) public vaultOf;
    address[] public allVaults;

    function createVault(
        address safeAddress,
        uint256 dailyLimit,
        uint256 cooldownDuration,
        address guardian
    ) external payable returns (address vault) {
        if (vaultOf[msg.sender] != address(0)) {
            revert VaultAlreadyExists();
        }

        vault = address(
            new CooldownVault{ value: msg.value }(
                msg.sender, safeAddress, dailyLimit, cooldownDuration, guardian
            )
        );
        vaultOf[msg.sender] = vault;
        allVaults.push(vault);

        emit VaultCreated(msg.sender, vault, safeAddress, dailyLimit, cooldownDuration);
    }

    function vaultCount() external view returns (uint256) {
        return allVaults.length;
    }

    function factoryVersion() external pure returns (uint256) {
        return FACTORY_VERSION;
    }
}
