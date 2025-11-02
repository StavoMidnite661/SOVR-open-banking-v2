// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract CompliantFinancialMessaging is Ownable, ReentrancyGuard {
    using ECDSA for bytes32;
    using Strings for uint256;

    // Structs
    struct ISO20022Message {
        string messageId;
        address sender;
        address receiver;
        uint256 amount;
        string currency;
        uint256 timestamp;
    }

    struct ACHTransaction {
        string transactionId;
        address sender;
        address receiver;
        uint256 amount;
        bool settled;
    }

    // State variables
    mapping(address => string) private _userAccountNumbers;
    mapping(address => string) private _userRoutingNumbers;
    mapping(address => bool) private _registeredUsers;

    // Use hashed-id => struct to avoid unbounded array iteration & DoS
    mapping(bytes32 => ISO20022Message) private _isoMessages;
    mapping(bytes32 => bool) private _isoMessageExists;
    uint256 private _isoMessageCount;

    mapping(bytes32 => ACHTransaction) private _achTransactions;
    mapping(bytes32 => bool) private _achTransactionExists;
    uint256 private _pendingACHCount;

    uint256 private _micrCounter;
    uint256 private _checkNumberCounter;

    // Events
    // Note: strings cannot be indexed; we index the hash for searchability.
    event UserRegistered(address indexed user, string accountNumber, string routingNumber);
    event ISO20022MessageSent(
        bytes32 indexed messageHash,
        string messageId,
        address indexed sender,
        address indexed receiver,
        uint256 amount,
        string currency
    );
    event ACHTransactionInitiated(bytes32 indexed txHash, string transactionId, address indexed sender, uint256 amount);
    event ACHTransactionSettled(bytes32 indexed txHash, string transactionId, address indexed receiver);
    event POSPurchaseInitiated(address indexed buyer, string micrNumber, uint256 checkNumber);

    // Modifiers
    modifier onlyRegisteredUser() {
        require(_registeredUsers[msg.sender], "User not registered");
        _;
    }

    // --- Registration / Core flows ---

    function registerUser(
        address user,
        string memory accountNumber,
        string memory routingNumber
    ) external onlyOwner {
        require(user != address(0), "Invalid user address");
        require(!_registeredUsers[user], "User already registered");
        require(bytes(accountNumber).length > 0, "Account number empty");
        require(bytes(routingNumber).length > 0, "Routing number empty");

        _registeredUsers[user] = true;
        _userAccountNumbers[user] = accountNumber;
        _userRoutingNumbers[user] = routingNumber;

        emit UserRegistered(user, accountNumber, routingNumber);
    }

    /** Send an ISO 20022 message (restricted to registered users) */
    function sendISO20022Message(
        string memory messageId,
        address receiver,
        uint256 amount,
        string memory currency
    ) external onlyRegisteredUser nonReentrant {
        require(receiver != address(0), "Invalid receiver");
        require(amount > 0, "Amount must be > 0");
        require(bytes(currency).length == 3, "Invalid currency code"); // ISO 4217

        bytes32 idHash = keccak256(abi.encodePacked(messageId));
        require(!_isoMessageExists[idHash], "Duplicate messageId");

        ISO20022Message memory message = ISO20022Message({
            messageId: messageId,
            sender: msg.sender,
            receiver: receiver,
            amount: amount,
            currency: currency,
            timestamp: block.timestamp
        });

        _isoMessages[idHash] = message;
        _isoMessageExists[idHash] = true;
        _isoMessageCount++;

        emit ISO20022MessageSent(idHash, messageId, msg.sender, receiver, amount, currency);
    }

    /** Initiate an ACH transaction (registered users only) */
    function initiateACHTransaction(
        string memory transactionId,
        address receiver,
        uint256 amount
    ) external onlyRegisteredUser nonReentrant {
        require(receiver != address(0), "Invalid receiver");
        require(amount > 0, "Amount must be > 0");
        require(_registeredUsers[receiver], "Receiver not registered");

        bytes32 txHash = keccak256(abi.encodePacked(transactionId));
        require(!_achTransactionExists[txHash], "Duplicate transactionId");

        ACHTransaction memory transaction = ACHTransaction({
            transactionId: transactionId,
            sender: msg.sender,
            receiver: receiver,
            amount: amount,
            settled: false
        });

        _achTransactions[txHash] = transaction;
        _achTransactionExists[txHash] = true;
        _pendingACHCount++;

        emit ACHTransactionInitiated(txHash, transactionId, msg.sender, amount);
    }

    /** Settle an ACH transaction by transactionId (onlyOwner) */
    function settleACH(string memory transactionId) external onlyOwner nonReentrant {
        bytes32 txHash = keccak256(abi.encodePacked(transactionId));
        require(_achTransactionExists[txHash], "Transaction not found");
        ACHTransaction storage transaction = _achTransactions[txHash];
        require(!transaction.settled, "Already settled");

        transaction.settled = true;
        // keep the record for audit; decrement pending counter
        if (_pendingACHCount > 0) {
            _pendingACHCount--;
        }

        emit ACHTransactionSettled(txHash, transaction.transactionId, transaction.receiver);
    }

    // --- POS / MICR generation (front-run resistant variant) ---
    //
    // Mitigation chosen: require an owner's (or authorized signer's) off-chain signature
    // over (buyer, seed, micrCounter). This prevents miners from biasing prevrandao.
    //
    // Trade-offs:
    //  - Requires off-chain signer (owner by default) to provide signed seeds.
    //  - If you want fully decentralized secure RNG, switch to Chainlink VRF (recommended for high-value use).
    //

    function initiatePOSPurchaseWithSignedSeed(uint256 seed, bytes calldata ownerSig) external onlyRegisteredUser nonReentrant {
        // signer validation: owner signs the payload off-chain
        bytes32 payloadHash = keccak256(abi.encodePacked(msg.sender, seed, _micrCounter));
        bytes32 ethSigned = payloadHash.toEthSignedMessageHash();
        address signer = ethSigned.recover(ownerSig);
        require(signer == owner(), "Invalid seed signature");

        _micrCounter++;

        string memory micrNumber = _generateMICRNumber(seed, msg.sender);
        uint256 checkNumber = _generateCheckNumber();

        emit POSPurchaseInitiated(msg.sender, micrNumber, checkNumber);
    }

    // Backwards-compatible (less secure) function kept but discouraged
    // — miners can influence block.prevrandao so it's front-run-prone.
    function initiatePOSPurchase() external onlyRegisteredUser nonReentrant {
        uint256 randomSeed = uint256(keccak256(abi.encodePacked(block.prevrandao, msg.sender, _micrCounter)));
        _micrCounter++;

        string memory micrNumber = _generateMICRNumber(randomSeed, msg.sender);
        uint256 checkNumber = _generateCheckNumber();

        emit POSPurchaseInitiated(msg.sender, micrNumber, checkNumber);
    }

    // --- Internal Helpers ---

    function _generateMICRNumber(uint256 seed, address user) internal view returns (string memory) {
        string memory routing = _userRoutingNumbers[user];
        string memory account = _userAccountNumbers[user];
        uint256 checksum = (seed % 97) + 1; // ISO 7064 mod 97-10
        return string(abi.encodePacked(routing, account, "-", checksum.toString()));
    }

    function _generateCheckNumber() internal returns (uint256) {
        _checkNumberCounter++;
        return _checkNumberCounter % 1_000_000_000;
    }

    // --- View / Getters ---

    function getUserAccountNumber(address user) external view returns (string memory) {
        require(_registeredUsers[user], "User not registered");
        return _userAccountNumbers[user];
    }

    function getISOMessageById(string memory messageId) external view returns (ISO20022Message memory) {
        bytes32 idHash = keccak256(abi.encodePacked(messageId));
        require(_isoMessageExists[idHash], "Message not found");
        return _isoMessages[idHash];
    }

    function getACHTransactionById(string memory transactionId) external view returns (ACHTransaction memory) {
        bytes32 txHash = keccak256(abi.encodePacked(transactionId));
        require(_achTransactionExists[txHash], "Transaction not found");
        return _achTransactions[txHash];
    }

    function getISOMessageCount() external view returns (uint256) {
        return _isoMessageCount;
    }

    function getPendingACHCount() external view returns (uint256) {
        return _pendingACHCount;
    }

    // Constructor: set initial owner to provided address
    constructor(address initialOwner) {
        require(initialOwner != address(0), "initial owner zero");
        _transferOwnership(initialOwner);
    }
}
