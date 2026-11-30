// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {ReleaseNote} from "../src/ReleaseNote.sol";

/// @notice Deploys two identical test artifacts. Not part of the registry.
contract DeployFixtures is Script {
    error UnexpectedChain(uint256 actual, uint256 expected);

    function run() external returns (ReleaseNote first, ReleaseNote second) {
        uint256 expected = vm.envOr("OAKSHIELD_EXPECT_CHAIN", uint256(1983));
        if (block.chainid != expected) revert UnexpectedChain(block.chainid, expected);

        vm.startBroadcast();
        first = new ReleaseNote();
        second = new ReleaseNote();
        vm.stopBroadcast();

        console2.log("ReleaseNote", address(first));
        console2.log("ReleaseNote", address(second));
        console2.log("chainId", block.chainid);
    }
}
