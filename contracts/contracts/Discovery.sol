// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

contract Discovery is ERC721, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    mapping(bytes32 => uint256) public tokenOfItem;
    uint256 private nextId = 1;
    string private root;

    error AlreadyDiscovered(bytes32 itemKey);
    event Discovered(uint256 indexed tokenId, bytes32 indexed itemKey, address indexed discoverer,
        string itemName, bytes32 parentA, bytes32 parentB);

    constructor(address admin, address minter, string memory baseURI_) ERC721("Discovery", "FUSE") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, minter);
        root = baseURI_;
    }

    function mintDiscovery(address to, bytes32 itemKey, string calldata itemName, bytes32 parentA,
        bytes32 parentB) external onlyRole(MINTER_ROLE) returns (uint256 tokenId) {
        if (tokenOfItem[itemKey] != 0) revert AlreadyDiscovered(itemKey);
        tokenId = nextId++;
        tokenOfItem[itemKey] = tokenId;
        _mint(to, tokenId);
        emit Discovered(tokenId, itemKey, to, itemName, parentA, parentB);
    }

    function setBaseURI(string calldata uri) external onlyRole(DEFAULT_ADMIN_ROLE) {
        root = uri;
    }

    function _baseURI() internal view override returns (string memory) {
        return root;
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
