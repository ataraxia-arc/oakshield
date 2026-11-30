// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @notice Tiny deployment used to test runtime bytecode hashing. Not part of the registry.
contract FingerprintFixture {
    uint256 public immutable marker;

    constructor(uint256 marker_) {
        marker = marker_;
    }

    function ping() external view returns (uint256) {
        return marker;
    }
}
