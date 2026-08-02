// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MalisafiEscrow
 * @dev Escrow contract for Malisafi Classifieds Marketplace.
 * Balances Web2 trust (via admin dispute resolution) and Web3 decentralization (buyer-seller direct confirmations).
 */
contract MalisafiEscrow {
    enum State { Created, Locked, Released, Refunded, Disputed }

    struct Transaction {
        address buyer;
        address seller;
        uint256 amount;
        State state;
        string itemId;
    }

    mapping(uint256 => Transaction) public transactions;
    uint256 public transactionCount;
    address public owner;

    event FundLocked(uint256 indexed txId, address buyer, address indexed seller, uint256 amount, string itemId);
    event FundReleased(uint256 indexed txId, address indexed seller);
    event FundRefunded(uint256 indexed txId, address indexed buyer);
    event TransactionDisputed(uint256 indexed txId, address indexed initiator);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the Malisafi admin can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Buyer initiates the purchase and locks funds in escrow.
     * @param _seller The address of the seller who will receive the funds.
     * @param _itemId The unique listing ID of the item being purchased.
     */
    function createEscrow(address _seller, string memory _itemId) external payable {
        require(msg.value > 0, "Amount must be greater than zero");
        require(_seller != address(0), "Invalid seller address");
        require(_seller != msg.sender, "Buyer cannot be the seller");

        transactions[transactionCount] = Transaction({
            buyer: msg.sender,
            seller: _seller,
            amount: msg.value,
            state: State.Locked,
            itemId: _itemId
        });

        emit FundLocked(transactionCount, msg.sender, _seller, msg.value, _itemId);
        transactionCount++;
    }

    /**
     * @dev Buyer confirms receipt of the item, releasing the locked funds to the seller.
     * @param _txId The unique ID of the escrow transaction.
     */
    function confirmReceipt(uint256 _txId) external {
        Transaction storage trx = transactions[_txId];
        require(msg.sender == trx.buyer, "Only buyer can confirm receipt");
        require(trx.state == State.Locked, "Funds are not currently locked");
        
        trx.state = State.Released;
        uint256 amountToTransfer = trx.amount;
        trx.amount = 0; // Prevent re-entrancy
        
        payable(trx.seller).transfer(amountToTransfer);
        emit FundReleased(_txId, trx.seller);
    }

    /**
     * @dev Initiates a dispute for a locked transaction if there is a delivery issue.
     * @param _txId The unique ID of the escrow transaction.
     */
    function dispute(uint256 _txId) external {
        Transaction storage trx = transactions[_txId];
        require(msg.sender == trx.buyer || msg.sender == trx.seller, "Only buyer or seller can dispute");
        require(trx.state == State.Locked, "Can only dispute locked transactions");

        trx.state = State.Disputed;
        emit TransactionDisputed(_txId, msg.sender);
    }

    /**
     * @dev Admin/Dispute resolution. Safely refunds the buyer.
     * @param _txId The unique ID of the escrow transaction.
     */
    function refundBuyer(uint256 _txId) external onlyOwner {
        Transaction storage trx = transactions[_txId];
        require(trx.state == State.Locked || trx.state == State.Disputed, "Invalid state for refund");

        trx.state = State.Refunded;
        uint256 amountToTransfer = trx.amount;
        trx.amount = 0; // Prevent re-entrancy

        payable(trx.buyer).transfer(amountToTransfer);
        emit FundRefunded(_txId, trx.buyer);
    }

    /**
     * @dev Admin/Dispute resolution. Releases the funds to the seller in case of false claims.
     * @param _txId The unique ID of the escrow transaction.
     */
    function forceRelease(uint256 _txId) external onlyOwner {
        Transaction storage trx = transactions[_txId];
        require(trx.state == State.Locked || trx.state == State.Disputed, "Invalid state for release");

        trx.state = State.Released;
        uint256 amountToTransfer = trx.amount;
        trx.amount = 0; // Prevent re-entrancy

        payable(trx.seller).transfer(amountToTransfer);
        emit FundReleased(_txId, trx.seller);
    }
}
