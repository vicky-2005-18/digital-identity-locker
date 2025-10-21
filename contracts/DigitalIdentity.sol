// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DigitalIdentity {
    struct Document {
        string ipfsHash;
        uint256 timestamp;
        bool exists;
    }

    mapping(address => Document[]) private userDocuments;
    mapping(address => mapping(string => bool)) private documentExists;

    event DocumentStored(address indexed user, string ipfsHash, uint256 timestamp);

    function storeDocument(string memory _ipfsHash) public {
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        require(!documentExists[msg.sender][_ipfsHash], "Document already stored");

        userDocuments[msg.sender].push(Document({
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp,
            exists: true
        }));

        documentExists[msg.sender][_ipfsHash] = true;

        emit DocumentStored(msg.sender, _ipfsHash, block.timestamp);
    }

    function getDocumentCount(address _user) public view returns (uint256) {
        return userDocuments[_user].length;
    }

    function getDocument(address _user, uint256 _index) public view returns (string memory, uint256) {
        require(_index < userDocuments[_user].length, "Index out of bounds");
        Document memory doc = userDocuments[_user][_index];
        return (doc.ipfsHash, doc.timestamp);
    }

    function getAllDocuments(address _user) public view returns (string[] memory, uint256[] memory) {
        uint256 count = userDocuments[_user].length;
        string[] memory hashes = new string[](count);
        uint256[] memory timestamps = new uint256[](count);

        for (uint256 i = 0; i < count; i++) {
            hashes[i] = userDocuments[_user][i].ipfsHash;
            timestamps[i] = userDocuments[_user][i].timestamp;
        }

        return (hashes, timestamps);
    }
}