/**
 * Malisafi Classifieds - escrowController.js
 * Part of the Node.js / Express Backend.
 * 
 * Orchestrates dual-channel Web2 (M-Pesa Ledger) and Web3 (Polygon Smart Contract) escrow state tracking.
 * Includes simulated Polygon Event listeners via Web3.js structures.
 */

// Centralized mock database for escrow transaction ledgers
const transactionLedger = {};

/**
 * ==========================================
 * CHANNEL A: WEB2 (M-PESA DARAJA API GATEWAY)
 * ==========================================
 */

/**
 * @route   POST /api/escrow/mpesa/pay
 * @desc    Simulate initiating Daraja STK Push and lock funds in the Malisafi platform escrow account
 * @access  Private
 */
exports.initiateMpesaEscrow = async (req, res) => {
  try {
    const { phoneNumber, amount, listingId, buyerId } = req.body;

    if (!phoneNumber || !amount || !listingId || !buyerId) {
      return res.status(400).json({
        success: false,
        message: "Missing parameters. Required: phoneNumber, amount, listingId, buyerId"
      });
    }

    const txId = `MPESA_TX_${Math.floor(100000 + Math.random() * 900000)}`;

    // Create Escrow Transaction Record with State: "Held" / "Locked"
    transactionLedger[txId] = {
      txId,
      channel: "M-PESA",
      phoneNumber,
      amount: parseFloat(amount),
      listingId,
      buyerId,
      state: "Locked", // Locked in Platform Escrow ledger immediately after Daraja simulated approval
      timestamp: new Date()
    };

    console.log(`[Malisafi Escrow] M-Pesa Funds Locked in Ledger. TxId: ${txId}, Amount: KSh ${amount}`);

    return res.status(200).json({
      success: true,
      transactionId: txId,
      message: "M-Pesa escrow transaction successfully created and funds locked in ledger.",
      status: "Locked"
    });
  } catch (error) {
    console.error("M-Pesa payment failure:", error);
    return res.status(500).json({ success: false, message: "M-Pesa gateway timed out." });
  }
};

/**
 * @route   POST /api/escrow/mpesa/confirm-receipt
 * @desc    Buyer confirms item receipt. Funds are released from the ledger to the seller.
 */
exports.confirmMpesaReceipt = async (req, res) => {
  try {
    const { txId } = req.body;
    const transaction = transactionLedger[txId];

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction record not found." });
    }

    if (transaction.state !== "Locked") {
      return res.status(400).json({ success: false, message: "Escrow must be locked to release." });
    }

    // Process disbursement (simulating paying out the seller's mobile wallet)
    transaction.state = "Released";
    transaction.disbursedAt = new Date();

    console.log(`[Malisafi Escrow] M-Pesa funds successfully disbursed to Seller's wallet for TxId: ${txId}`);

    return res.status(200).json({
      success: true,
      message: "Funds successfully released and disbursed to the seller's M-Pesa account.",
      transaction
    });
  } catch (error) {
    console.error("Release M-Pesa failed:", error);
    return res.status(500).json({ success: false, message: "Internal ledger release failure." });
  }
};


/**
 * ==========================================
 * CHANNEL B: WEB3 (POLYGON ESCROW CONTRACT SUITE)
 * ==========================================
 */

/**
 * @route   POST /api/escrow/crypto/register
 * @desc    Manual/Auto webhook notifying Node.js backend of a locked transaction hash on Polygon
 */
exports.registerCryptoEscrow = async (req, res) => {
  try {
    const { txHash, listingId } = req.body;

    if (!txHash || !listingId) {
      return res.status(400).json({ success: false, message: "Missing txHash or listingId parameters." });
    }

    const txId = `ETH_TX_${Date.now()}`;
    transactionLedger[txId] = {
      txId,
      channel: "POLYGON",
      txHash,
      listingId,
      state: "Locked",
      timestamp: new Date()
    };

    console.log(`[Malisafi Escrow] Web3 Escrow Transaction registered in DB. Hash: ${txHash}`);

    return res.status(201).json({
      success: true,
      message: "Transaction hash registered. Syncing node with Polygon block confirmations...",
      transactionId: txId
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to record block hash." });
  }
};

/**
 * Web3.js Solidity Contract Event Listener (Demonstrative)
 * In production, run this Daemon process to automatically index Polygon blocks for the Escrow contract.
 */
exports.startPolygonEventListener = (web3Instance, contractAddress, abi) => {
  try {
    console.log(`[Polygon Sync Engine] Initializing listener on MalisafiEscrow at: ${contractAddress}`);

    /*
     * Web3.js / Ethers.js Code:
     * 
     * const contract = new web3Instance.eth.Contract(abi, contractAddress);
     * 
     * // 1. Listen for FundLocked events
     * contract.events.FundLocked({ fromBlock: 'latest' })
     *   .on('data', async (event) => {
     *     const { txId, buyer, seller, amount, itemId } = event.returnValues;
     *     console.log(`[BLOCKCHAIN] FundLocked detected: Tx#${txId} locked by ${buyer}`);
     *     
     *     // Automatically update status in MongoDB
     *     await MongoEscrowTx.create({
     *       blockchainTxId: txId,
     *       buyerAddress: buyer,
     *       sellerAddress: seller,
     *       amount: web3Instance.utils.fromWei(amount, 'ether'),
     *       listingId: itemId,
     *       state: 'Locked'
     *     });
     *   })
     *   .on('error', err => console.error("Event listener error:", err));
     * 
     * // 2. Listen for FundReleased events
     * contract.events.FundReleased({ fromBlock: 'latest' })
     *   .on('data', async (event) => {
     *     const { txId } = event.returnValues;
     *     await MongoEscrowTx.findOneAndUpdate({ blockchainTxId: txId }, { state: 'Released' });
     *   });
     */

  } catch (e) {
    console.error("Failed to start Polygon Daemon sync listener:", e);
  }
};
