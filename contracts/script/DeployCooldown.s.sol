// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Script, console2 } from "forge-std/Script.sol";
import { CooldownVaultFactory } from "../src/CooldownVaultFactory.sol";

contract DeployCooldown is Script {
    function run() external returns (CooldownVaultFactory factory) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        require(block.chainid == 143, "Cooldown: mainnet chain id 143 required");

        vm.startBroadcast(deployerPrivateKey);
        factory = new CooldownVaultFactory();
        vm.stopBroadcast();

        require(factory.vaultCount() == 0, "Cooldown: unexpected initial vault count");
        console2.log("Chain ID", block.chainid);
        console2.log("Deployer", deployer);
        console2.log("CooldownVaultFactory", address(factory));
        console2.log("Initial vault count", factory.vaultCount());
    }
}
