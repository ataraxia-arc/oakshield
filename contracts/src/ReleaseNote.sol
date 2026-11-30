// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @notice Test artifact for release verification. It holds no assets and has no admin.
/// @dev Two deployments of this contract have the same runtime bytecode and different addresses.
contract ReleaseNote {
    function applicationId() external pure returns (string memory) {
        return "oakshield-release-note";
    }
}
