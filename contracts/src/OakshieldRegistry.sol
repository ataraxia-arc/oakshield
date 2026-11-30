// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title OakshieldRegistry
/// @notice Publisher-authored release records for Oakshield.
/// @dev This contract does not custody funds, has no administrator, and is not upgradeable.
///      Publishing endorses a deployment. It does not prove that the publisher deployed,
///      owns, or maintains the target contract, or that the publisher is a trustworthy organization.
///      Namespace uniqueness is per publisher and exact byte string. The contract does not
///      case-fold names and does not make a namespace globally exclusive.
contract OakshieldRegistry {
    uint256 public constant MAX_NAMESPACE_LENGTH = 64;
    uint256 public constant MAX_VERSION_LENGTH = 32;
    uint256 public constant MAX_PROJECTS_PER_PUBLISHER = 128;
    uint256 public constant MAX_RELEASES_PER_PROJECT = 128;
    bytes32 public constant REGISTRY_ID = keccak256("oakshield.registry.v1");

    struct Project {
        address publisher;
        bytes32 namespaceHash;
        uint64 createdAt;
        bytes32 metadataHash;
        bool exists;
    }

    struct Release {
        bytes32 projectId;
        address publisher;
        bytes32 versionHash;
        address deployment;
        bytes32 runtimeCodehash;
        bytes32 manifestHash;
        uint64 publishedAt;
        uint64 revokedAt;
        bool exists;
    }

    mapping(bytes32 => Project) private _projects;
    mapping(bytes32 => Release) private _releases;
    mapping(bytes32 => string) private _namespaces;
    mapping(bytes32 => string) private _versions;
    mapping(bytes32 => bytes32[]) private _projectReleaseIds;
    mapping(address => bytes32[]) private _publisherProjectIds;
    mapping(address => bytes32[]) private _deploymentReleaseIds;

    error EmptyNamespace();
    error NamespaceTooLong(uint256 length);
    error EmptyVersion();
    error VersionTooLong(uint256 length);
    error ProjectExists(bytes32 projectId);
    error ProjectUnknown(bytes32 projectId);
    error NotPublisher(address caller, address publisher);
    error ReleaseExists(bytes32 releaseId);
    error ZeroDeployment();
    error EmptyRuntimeCode(address deployment);
    error ReleaseUnknown(bytes32 releaseId);
    error AlreadyRevoked(bytes32 releaseId);
    error TooManyProjects(address publisher);
    error TooManyReleases(bytes32 projectId);

    event ProjectRegistered(
        bytes32 indexed projectId,
        address indexed publisher,
        string namespace,
        bytes32 metadataHash
    );

    event ReleasePublished(
        bytes32 indexed releaseId,
        bytes32 indexed projectId,
        address indexed publisher,
        address deployment,
        bytes32 runtimeCodehash,
        string version,
        bytes32 manifestHash
    );

    event ReleaseRevoked(
        bytes32 indexed releaseId,
        bytes32 indexed projectId,
        address indexed publisher,
        uint64 revokedAt
    );

    function registryId() external pure returns (bytes32) {
        return REGISTRY_ID;
    }

    /// @dev Uses ABI encoding of the publisher and the namespace hash. Do not replace this with string concatenation.
    function projectIdFor(address publisher, string calldata namespace) public pure returns (bytes32) {
        return keccak256(abi.encode(publisher, keccak256(bytes(namespace))));
    }

    function releaseIdFor(bytes32 projectId, string calldata version) public pure returns (bytes32) {
        return keccak256(abi.encode(projectId, keccak256(bytes(version))));
    }

    function registerProject(string calldata namespace, bytes32 metadataHash) external returns (bytes32 projectId) {
        uint256 length = bytes(namespace).length;
        if (length == 0) revert EmptyNamespace();
        if (length > MAX_NAMESPACE_LENGTH) revert NamespaceTooLong(length);

        projectId = projectIdFor(msg.sender, namespace);
        if (_projects[projectId].exists) revert ProjectExists(projectId);
        if (_publisherProjectIds[msg.sender].length >= MAX_PROJECTS_PER_PUBLISHER) {
            revert TooManyProjects(msg.sender);
        }

        _projects[projectId] = Project({
            publisher: msg.sender,
            namespaceHash: keccak256(bytes(namespace)),
            createdAt: uint64(block.timestamp),
            metadataHash: metadataHash,
            exists: true
        });
        _namespaces[projectId] = namespace;
        _publisherProjectIds[msg.sender].push(projectId);

        emit ProjectRegistered(projectId, msg.sender, namespace, metadataHash);
    }

    function publishRelease(
        bytes32 projectId,
        string calldata version,
        address deployment,
        bytes32 manifestHash
    ) external returns (bytes32 releaseId) {
        Project storage project = _projects[projectId];
        if (!project.exists) revert ProjectUnknown(projectId);
        if (project.publisher != msg.sender) revert NotPublisher(msg.sender, project.publisher);

        uint256 length = bytes(version).length;
        if (length == 0) revert EmptyVersion();
        if (length > MAX_VERSION_LENGTH) revert VersionTooLong(length);
        if (deployment == address(0)) revert ZeroDeployment();
        if (deployment.code.length == 0) revert EmptyRuntimeCode(deployment);

        releaseId = releaseIdFor(projectId, version);
        if (_releases[releaseId].exists) revert ReleaseExists(releaseId);
        if (_projectReleaseIds[projectId].length >= MAX_RELEASES_PER_PROJECT) revert TooManyReleases(projectId);

        bytes32 runtimeCodehash = deployment.codehash;
        _releases[releaseId] = Release({
            projectId: projectId,
            publisher: msg.sender,
            versionHash: keccak256(bytes(version)),
            deployment: deployment,
            runtimeCodehash: runtimeCodehash,
            manifestHash: manifestHash,
            publishedAt: uint64(block.timestamp),
            revokedAt: 0,
            exists: true
        });
        _versions[releaseId] = version;
        _projectReleaseIds[projectId].push(releaseId);
        _deploymentReleaseIds[deployment].push(releaseId);

        emit ReleasePublished(releaseId, projectId, msg.sender, deployment, runtimeCodehash, version, manifestHash);
    }

    function revokeRelease(bytes32 releaseId) external {
        Release storage release = _releases[releaseId];
        if (!release.exists) revert ReleaseUnknown(releaseId);
        if (release.publisher != msg.sender) revert NotPublisher(msg.sender, release.publisher);
        if (release.revokedAt != 0) revert AlreadyRevoked(releaseId);

        release.revokedAt = uint64(block.timestamp);
        emit ReleaseRevoked(releaseId, release.projectId, msg.sender, release.revokedAt);
    }

    function getProject(bytes32 projectId)
        external
        view
        returns (
            address publisher,
            bytes32 namespaceHash,
            uint64 createdAt,
            bytes32 metadataHash,
            bool exists,
            string memory namespace
        )
    {
        Project storage project = _projects[projectId];
        return (
            project.publisher,
            project.namespaceHash,
            project.createdAt,
            project.metadataHash,
            project.exists,
            _namespaces[projectId]
        );
    }

    function getRelease(bytes32 releaseId)
        external
        view
        returns (
            bytes32 projectId,
            address publisher,
            address deployment,
            bytes32 runtimeCodehash,
            bytes32 manifestHash,
            uint64 publishedAt,
            uint64 revokedAt,
            bool exists
        )
    {
        Release storage release = _releases[releaseId];
        return (
            release.projectId,
            release.publisher,
            release.deployment,
            release.runtimeCodehash,
            release.manifestHash,
            release.publishedAt,
            release.revokedAt,
            release.exists
        );
    }

    function namespaceOf(bytes32 projectId) external view returns (string memory) {
        return _namespaces[projectId];
    }

    function versionOf(bytes32 releaseId) external view returns (string memory) {
        return _versions[releaseId];
    }

    function isReleaseActive(bytes32 releaseId) external view returns (bool) {
        Release storage release = _releases[releaseId];
        return release.exists && release.revokedAt == 0;
    }

    function projectReleaseCount(bytes32 projectId) external view returns (uint256) {
        return _projectReleaseIds[projectId].length;
    }

    function projectReleaseIdAt(bytes32 projectId, uint256 index) external view returns (bytes32) {
        return _projectReleaseIds[projectId][index];
    }

    function deploymentReleaseCount(address deployment) external view returns (uint256) {
        return _deploymentReleaseIds[deployment].length;
    }

    function deploymentReleaseIdAt(address deployment, uint256 index) external view returns (bytes32) {
        return _deploymentReleaseIds[deployment][index];
    }

    function publisherProjectCount(address publisher) external view returns (uint256) {
        return _publisherProjectIds[publisher].length;
    }

    function publisherProjectIdAt(address publisher, uint256 index) external view returns (bytes32) {
        return _publisherProjectIds[publisher][index];
    }
}
