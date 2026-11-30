// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {OakshieldRegistry} from "../src/OakshieldRegistry.sol";

/// @notice Deploys an immutable OakshieldRegistry.
/// @dev The signer stays outside this file. Default expected chain is QIE Testnet (1983).
///      Set OAKSHIELD_EXPECT_CHAIN=1990 only for an explicit mainnet deployment.
///      Set OAKSHIELD_EXPECT_CHAIN=31337 only for a local Anvil rehearsal.
contract Deploy is Script {
    error UnexpectedChain(uint256 actual, uint256 expected);

    function run() external returns (OakshieldRegistry registry) {
        uint256 expected = vm.envOr("OAKSHIELD_EXPECT_CHAIN", uint256(1983));
        if (block.chainid != expected) revert UnexpectedChain(block.chainid, expected);

        vm.startBroadcast();
        registry = new OakshieldRegistry();
        vm.stopBroadcast();

        console2.log("OakshieldRegistry", address(registry));
        console2.log("chainId", block.chainid);
        console2.logBytes32(registry.registryId());
    }
}
