// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Asset.sol";

contract ACHCreditController {
    Asset private _assetContract;
    mapping(address => uint256) public creditBalances;

    event Deposit(address indexed user, uint256 amount);
    event PaymentMade(address indexed from, address indexed to, uint256 amount, uint256 indexed tokenId);

    constructor(address assetContractAddress) {
        _assetContract = Asset(assetContractAddress);
    }

    function deposit() public payable {
        require(msg.value > 0, "Deposit must be greater than zero");
        creditBalances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    function approveAndPay(uint256 tokenId) public {
        (string memory description, uint256 price, address seller, bool isForSale) = _assetContract.assetDetails(tokenId);
        require(isForSale, "Asset is not for sale");

        address buyer = msg.sender;

        require(creditBalances[buyer] >= price, "Insufficient credit");

        // "Transfer" credit
        creditBalances[buyer] -= price;
        creditBalances[seller] += price;

        // Transfer the asset
        _assetContract.purchaseAsset(tokenId, buyer);

        emit PaymentMade(buyer, seller, price, tokenId);
    }

    function withdraw(uint256 amount) public {
        require(creditBalances[msg.sender] >= amount, "Insufficient credit");
        creditBalances[msg.sender] -= amount;
        payable(msg.sender).transfer(amount);
    }
}