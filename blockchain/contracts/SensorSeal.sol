// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SensorSeal is ERC721URIStorage, Ownable, ReentrancyGuard {

    struct Attestation {
        uint256 deviceTokenId;
        bytes32 dataHash;
        uint256 timestamp;
        address attestedBy;
    }

    uint256 private _nextTokenId;

    // deviceTokenId => attestations
    mapping(uint256 => Attestation[]) public deviceAttestationsList;

    // dataHash => attestation (for verification lookup)
    mapping(bytes32 => Attestation) public hashToAttestation;

    // Quick existence check
    mapping(bytes32 => bool) public hashExists;

    uint256 public totalAttestations;
    uint256 public totalDevices;

    event DeviceRegistered(
        uint256 indexed tokenId,
        address indexed owner,
        string tokenURI
    );

    event ReadingAttested(
        uint256 indexed deviceTokenId,
        bytes32 indexed dataHash,
        uint256 timestamp,
        address attestedBy
    );

    constructor() ERC721("SensorSeal", "SEAL") Ownable(msg.sender) {}

    function registerDevice(string memory _tokenURI) external returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, _tokenURI);
        totalDevices++;
        emit DeviceRegistered(tokenId, msg.sender, _tokenURI);
        return tokenId;
    }

    function attestReading(
        uint256 _deviceTokenId,
        bytes32 _dataHash
    ) external nonReentrant {
        require(ownerOf(_deviceTokenId) == msg.sender, "Not device owner");
        require(!hashExists[_dataHash], "Hash already attested");

        Attestation memory attestation = Attestation({
            deviceTokenId: _deviceTokenId,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            attestedBy: msg.sender
        });

        deviceAttestationsList[_deviceTokenId].push(attestation);
        hashToAttestation[_dataHash] = attestation;
        hashExists[_dataHash] = true;
        totalAttestations++;

        emit ReadingAttested(_deviceTokenId, _dataHash, block.timestamp, msg.sender);
    }

    function verifyReading(bytes32 _dataHash)
        external
        view
        returns (bool exists, Attestation memory attestation)
    {
        exists = hashExists[_dataHash];
        if (exists) {
            attestation = hashToAttestation[_dataHash];
        }
    }

    function getDeviceAttestations(uint256 _deviceTokenId)
        external
        view
        returns (Attestation[] memory)
    {
        return deviceAttestationsList[_deviceTokenId];
    }

    function getDeviceAttestationCount(uint256 _deviceTokenId)
        external
        view
        returns (uint256)
    {
        return deviceAttestationsList[_deviceTokenId].length;
    }
}
