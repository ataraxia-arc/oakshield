// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {OakshieldRegistry} from "../src/OakshieldRegistry.sol";
import {FingerprintFixture} from "../src/FingerprintFixture.sol";

/// @notice Random callers cannot rewrite a publisher-authored release.
contract OakshieldRegistryInvariant is Test {
    OakshieldRegistry internal registry;
    FingerprintFixture internal fixture;
    address internal publisher = makeAddr("publisher");
    bytes32 internal projectId;
    bytes32 internal releaseId;
    bytes32 internal manifest = bytes32(uint256(2));

    function setUp() public {
        registry = new OakshieldRegistry();
        fixture = new FingerprintFixture(7);
        vm.prank(publisher);
        projectId = registry.registerProject("atlas", bytes32(uint256(1)));
        vm.prank(publisher);
        releaseId = registry.publishRelease(projectId, "1.0.0", address(fixture), manifest);
        targetContract(address(registry));
        // The publisher is not a fuzzer sender. Authorized revocation is covered by unit tests.
    }

    function invariant_endorsedReleaseIsImmutable() public view {
        (
            bytes32 recordedProject,
            address recordedPublisher,
            address deployment,
            bytes32 runtimeCodehash,
            bytes32 recordedManifest,
            ,
            uint64 revokedAt,
            bool exists
        ) = registry.getRelease(releaseId);

        assertTrue(exists);
        assertEq(recordedProject, projectId);
        assertEq(recordedPublisher, publisher);
        assertEq(deployment, address(fixture));
        assertEq(runtimeCodehash, address(fixture).codehash);
        assertEq(recordedManifest, manifest);
        assertEq(revokedAt, 0);
        assertEq(registry.versionOf(releaseId), "1.0.0");
        assertTrue(registry.isReleaseActive(releaseId));
    }
}
