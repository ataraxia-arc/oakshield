// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {OakshieldRegistry} from "../src/OakshieldRegistry.sol";
import {FingerprintFixture} from "../src/FingerprintFixture.sol";
import {ReleaseNote} from "../src/ReleaseNote.sol";

contract OakshieldRegistryTest is Test {
    OakshieldRegistry internal registry;
    FingerprintFixture internal fixtureA;
    FingerprintFixture internal fixtureB;

    address internal publisher = makeAddr("publisher");
    address internal other = makeAddr("other");

    function setUp() public {
        registry = new OakshieldRegistry();
        fixtureA = new FingerprintFixture(1);
        fixtureB = new FingerprintFixture(1);
    }

    function _register(address who, string memory namespace) internal returns (bytes32 projectId) {
        vm.prank(who);
        projectId = registry.registerProject(namespace, bytes32(0));
    }

    function _publish(address who, bytes32 projectId, string memory version, address deployment)
        internal
        returns (bytes32 releaseId)
    {
        vm.prank(who);
        releaseId = registry.publishRelease(projectId, version, deployment, bytes32(0));
    }

    function test_registryId() public view {
        assertEq(registry.registryId(), keccak256("oakshield.registry.v1"));
    }

    function test_registerProject_deterministicId() public {
        bytes32 expected = registry.projectIdFor(publisher, "atlas-payments");
        bytes32 projectId = _register(publisher, "atlas-payments");
        assertEq(projectId, expected);

        (
            address recordedPublisher,
            bytes32 namespaceHash,
            uint64 createdAt,
            bytes32 metadataHash,
            bool exists,
            string memory namespace
        ) = registry.getProject(projectId);

        assertEq(recordedPublisher, publisher);
        assertEq(namespaceHash, keccak256(bytes("atlas-payments")));
        assertGt(createdAt, 0);
        assertEq(metadataHash, bytes32(0));
        assertTrue(exists);
        assertEq(namespace, "atlas-payments");
        assertEq(registry.publisherProjectCount(publisher), 1);
        assertEq(registry.publisherProjectIdAt(publisher, 0), projectId);
    }

    function test_namespaceIsolationBetweenPublishers() public {
        bytes32 a = _register(publisher, "shared-name");
        bytes32 b = _register(other, "shared-name");
        assertTrue(a != b);
        (address publisherA,,,,,) = registry.getProject(a);
        (address publisherB,,,,,) = registry.getProject(b);
        assertEq(publisherA, publisher);
        assertEq(publisherB, other);
    }

    function test_register_rejectsDuplicateExactNamespace() public {
        _register(publisher, "atlas-payments");
        vm.prank(publisher);
        vm.expectRevert();
        registry.registerProject("atlas-payments", bytes32(0));
    }

    function test_register_allowsDifferentCaseBecauseContractDoesNotFold() public {
        bytes32 lower = _register(publisher, "atlas");
        bytes32 upper = _register(publisher, "Atlas");
        assertTrue(lower != upper);
    }

    function test_register_rejectsEmptyAndLongNamespace() public {
        vm.prank(publisher);
        vm.expectRevert(OakshieldRegistry.EmptyNamespace.selector);
        registry.registerProject("", bytes32(0));

        string memory tooLong = "abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklm";
        assertGt(bytes(tooLong).length, 64);
        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.NamespaceTooLong.selector, bytes(tooLong).length));
        registry.registerProject(tooLong, bytes32(0));
    }

    function test_publishRelease_recordsRuntimeCodehash() public {
        bytes32 projectId = _register(publisher, "atlas-payments");
        bytes32 expectedRelease = registry.releaseIdFor(projectId, "1.4.0");

        vm.expectEmit(true, true, true, true);
        emit OakshieldRegistry.ReleasePublished(
            expectedRelease,
            projectId,
            publisher,
            address(fixtureA),
            address(fixtureA).codehash,
            "1.4.0",
            bytes32(0)
        );

        bytes32 releaseId = _publish(publisher, projectId, "1.4.0", address(fixtureA));
        assertEq(releaseId, expectedRelease);

        (
            bytes32 recordedProject,
            address recordedPublisher,
            address deployment,
            bytes32 runtimeCodehash,
            bytes32 manifestHash,
            uint64 publishedAt,
            uint64 revokedAt,
            bool exists
        ) = registry.getRelease(releaseId);

        assertEq(recordedProject, projectId);
        assertEq(recordedPublisher, publisher);
        assertEq(deployment, address(fixtureA));
        assertEq(runtimeCodehash, address(fixtureA).codehash);
        assertEq(runtimeCodehash, keccak256(address(fixtureA).code));
        assertEq(manifestHash, bytes32(0));
        assertGt(publishedAt, 0);
        assertEq(revokedAt, 0);
        assertTrue(exists);
        assertEq(registry.versionOf(releaseId), "1.4.0");
        assertEq(registry.namespaceOf(projectId), "atlas-payments");
        assertTrue(registry.isReleaseActive(releaseId));
        assertEq(registry.projectReleaseCount(projectId), 1);
        assertEq(registry.deploymentReleaseCount(address(fixtureA)), 1);
    }

    function test_identicalBytecodeDoesNotImplyTheSameDeployment() public {
        assertTrue(address(fixtureA) != address(fixtureB));
        assertEq(address(fixtureA).codehash, address(fixtureB).codehash);

        bytes32 projectId = _register(publisher, "atlas-payments");
        bytes32 releaseId = _publish(publisher, projectId, "1.4.0", address(fixtureA));
        (,, address deployment,,,,,) = registry.getRelease(releaseId);
        assertEq(deployment, address(fixtureA));
        assertTrue(deployment != address(fixtureB));
    }

    function test_publish_rejectsDuplicateVersion() public {
        bytes32 projectId = _register(publisher, "atlas-payments");
        _publish(publisher, projectId, "1.4.0", address(fixtureA));
        vm.prank(publisher);
        vm.expectRevert();
        registry.publishRelease(projectId, "1.4.0", address(fixtureB), bytes32(0));
    }

    function test_publish_keepsPriorReleaseImmutableWhenANewVersionIsPublished() public {
        bytes32 projectId = _register(publisher, "atlas-payments");
        bytes32 first = _publish(publisher, projectId, "1.4.0", address(fixtureA));
        bytes32 second = _publish(publisher, projectId, "1.5.0", address(fixtureB));
        assertTrue(first != second);
        (,, address deployment, bytes32 runtimeCodehash,,,,) = registry.getRelease(first);
        assertEq(deployment, address(fixtureA));
        assertEq(runtimeCodehash, address(fixtureA).codehash);
        assertEq(registry.projectReleaseCount(projectId), 2);
    }

    function test_publish_rejectsUnknownProjectUnauthorizedZeroAndEmptyCode() public {
        bytes32 missing = registry.projectIdFor(publisher, "missing");
        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.ProjectUnknown.selector, missing));
        registry.publishRelease(missing, "1.0.0", address(fixtureA), bytes32(0));

        bytes32 projectId = _register(publisher, "atlas-payments");
        vm.prank(other);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.NotPublisher.selector, other, publisher));
        registry.publishRelease(projectId, "1.0.0", address(fixtureA), bytes32(0));

        vm.prank(publisher);
        vm.expectRevert(OakshieldRegistry.ZeroDeployment.selector);
        registry.publishRelease(projectId, "1.0.0", address(0), bytes32(0));

        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.EmptyRuntimeCode.selector, other));
        registry.publishRelease(projectId, "1.0.0", other, bytes32(0));

        vm.prank(publisher);
        vm.expectRevert(OakshieldRegistry.EmptyVersion.selector);
        registry.publishRelease(projectId, "", address(fixtureA), bytes32(0));
    }

    function test_revoke_onlyPublisherAndPreservesRecord() public {
        bytes32 projectId = _register(publisher, "atlas-payments");
        bytes32 releaseId = _publish(publisher, projectId, "1.4.0", address(fixtureA));

        vm.prank(other);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.NotPublisher.selector, other, publisher));
        registry.revokeRelease(releaseId);

        vm.prank(publisher);
        registry.revokeRelease(releaseId);

        assertFalse(registry.isReleaseActive(releaseId));
        (
            ,
            ,
            address deployment,
            bytes32 runtimeCodehash,
            ,
            ,
            uint64 revokedAt,
            bool exists
        ) = registry.getRelease(releaseId);
        assertEq(deployment, address(fixtureA));
        assertEq(runtimeCodehash, address(fixtureA).codehash);
        assertGt(revokedAt, 0);
        assertTrue(exists);

        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.AlreadyRevoked.selector, releaseId));
        registry.revokeRelease(releaseId);
    }

    function test_revoke_unknownRelease() public {
        bytes32 missing = keccak256("missing");
        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.ReleaseUnknown.selector, missing));
        registry.revokeRelease(missing);
    }

    function test_projectsStayIsolated() public {
        bytes32 projectA = _register(publisher, "atlas");
        bytes32 projectB = _register(publisher, "harbor");
        bytes32 releaseA = _publish(publisher, projectA, "1.0.0", address(fixtureA));
        _publish(publisher, projectB, "1.0.0", address(fixtureB));
        assertEq(registry.projectReleaseCount(projectA), 1);
        assertEq(registry.projectReleaseIdAt(projectA, 0), releaseA);
        assertEq(registry.projectReleaseCount(projectB), 1);
    }

    function testFuzz_unauthorizedCallerCannotPublishOrRevoke(address attacker) public {
        vm.assume(attacker != publisher);
        vm.assume(attacker.code.length == 0);
        bytes32 projectId = _register(publisher, "atlas-payments");
        bytes32 releaseId = _publish(publisher, projectId, "1.4.0", address(fixtureA));

        vm.prank(attacker);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.NotPublisher.selector, attacker, publisher));
        registry.publishRelease(projectId, "9.9.9", address(fixtureA), bytes32(0));

        vm.prank(attacker);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.NotPublisher.selector, attacker, publisher));
        registry.revokeRelease(releaseId);

        assertTrue(registry.isReleaseActive(releaseId));
    }

    function test_missingReleaseIsNotActive() public view {
        bytes32 missing = keccak256("missing");
        (,,,,,,, bool exists) = registry.getRelease(missing);
        assertFalse(exists);
        assertFalse(registry.isReleaseActive(missing));
        assertEq(registry.versionOf(missing), "");
    }

    function test_publish_rejectsOverlongVersionAndValue() public {
        bytes32 projectId = _register(publisher, "atlas-payments");
        string memory tooLong = "123456789012345678901234567890123";
        assertGt(bytes(tooLong).length, 32);
        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.VersionTooLong.selector, bytes(tooLong).length));
        registry.publishRelease(projectId, tooLong, address(fixtureA), bytes32(0));

        vm.deal(publisher, 1 ether);
        bytes memory callData = abi.encodeWithSelector(
            registry.publishRelease.selector, projectId, "1.0.0", address(fixtureA), bytes32(0)
        );
        vm.prank(publisher);
        (bool paid,) = address(registry).call{value: 1}(callData);
        assertFalse(paid);
        assertEq(address(registry).balance, 0);
        bytes32 releaseId = registry.releaseIdFor(projectId, "1.0.0");
        (,,,,,,, bool exists) = registry.getRelease(releaseId);
        assertFalse(exists);
    }

    function test_registryRejectsBareValue() public {
        vm.deal(publisher, 1 ether);
        vm.prank(publisher);
        (bool ok,) = address(registry).call{value: 1}("");
        assertFalse(ok);
        assertEq(address(registry).balance, 0);
    }

    function test_revokedVersionCannotBeRepublished() public {
        bytes32 projectId = _register(publisher, "atlas-payments");
        bytes32 releaseId = _publish(publisher, projectId, "1.4.0", address(fixtureA));
        vm.prank(publisher);
        registry.revokeRelease(releaseId);

        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.ReleaseExists.selector, releaseId));
        registry.publishRelease(projectId, "1.4.0", address(fixtureB), bytes32(0));

        (,, address deployment,,,,,) = registry.getRelease(releaseId);
        assertEq(deployment, address(fixtureA));
        assertFalse(registry.isReleaseActive(releaseId));
    }

    function test_publishersCanEndorseTheSameDeploymentIndependently() public {
        bytes32 projectA = _register(publisher, "atlas");
        bytes32 projectB = _register(other, "atlas");
        bytes32 releaseA = _publish(publisher, projectA, "1.0.0", address(fixtureA));
        bytes32 releaseB = _publish(other, projectB, "1.0.0", address(fixtureA));
        assertTrue(releaseA != releaseB);
        (, address publisherA,,,,,,) = registry.getRelease(releaseA);
        (, address publisherB,,,,,,) = registry.getRelease(releaseB);
        assertEq(publisherA, publisher);
        assertEq(publisherB, other);
    }

    function test_releaseNoteDeploymentsShareBytecodeButNotAddress() public {
        ReleaseNote first = new ReleaseNote();
        ReleaseNote second = new ReleaseNote();
        assertTrue(address(first) != address(second));
        assertEq(address(first).codehash, address(second).codehash);
        assertGt(address(first).code.length, 0);
    }

    function test_projectAndReleaseCapsAreEnforced() public {
        for (uint256 i = 0; i < registry.MAX_PROJECTS_PER_PUBLISHER(); i++) {
            vm.prank(publisher);
            registry.registerProject(string(abi.encodePacked("n", vm.toString(i))), bytes32(0));
        }
        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.TooManyProjects.selector, publisher));
        registry.registerProject("one-more", bytes32(0));

        bytes32 projectId = registry.publisherProjectIdAt(publisher, 0);
        for (uint256 i = 0; i < registry.MAX_RELEASES_PER_PROJECT(); i++) {
            vm.prank(publisher);
            registry.publishRelease(projectId, vm.toString(i), address(fixtureA), bytes32(0));
        }
        vm.prank(publisher);
        vm.expectRevert(abi.encodeWithSelector(OakshieldRegistry.TooManyReleases.selector, projectId));
        registry.publishRelease(projectId, "overflow", address(fixtureA), bytes32(0));
    }
}
