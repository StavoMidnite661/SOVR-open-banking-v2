// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract Asset is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    struct AssetDetails {
        string description;
        uint256 price;
        address seller;
        bool isForSale;
    }

    mapping(uint256 => AssetDetails) public assetDetails;

    event AssetForSale(uint256 indexed tokenId, uint256 price, address indexed seller);
    event AssetSold(uint256 indexed tokenId, address indexed newOwner);

    constructor(address initialOwner) ERC721("Private Property Asset", "PPA") {
        _transferOwnership(initialOwner);
    }

    function mintAsset(address owner, string memory description, uint256 price) public onlyOwner {
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        _safeMint(owner, tokenId);

        assetDetails[tokenId] = AssetDetails({
            description: description,
            price: price,
            seller: owner,
            isForSale: true
        });

        emit AssetForSale(tokenId, price, owner);
    }

    function purchaseAsset(uint256 tokenId, address buyer) public {
        AssetDetails storage details = assetDetails[tokenId];
        require(details.isForSale, "Asset not for sale");
        require(ownerOf(tokenId) == details.seller, "Seller does not own the asset");

        // This function would be called by the ACHCreditController after payment is confirmed.
        // For now, we will just transfer the asset.
        _transfer(details.seller, buyer, tokenId);
        details.isForSale = false;

        emit AssetSold(tokenId, buyer);
    }
}