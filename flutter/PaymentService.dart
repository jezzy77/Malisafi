import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:web3dart/web3dart.dart';

/**
 * Malisafi Classifieds - PaymentService.dart
 * Part of the Flutter Mobile Frontend for Malisafi.
 * 
 * Elegant "Yin-Yang" dual-channel payment gateway adapter.
 * Intelligently orchestrates:
 *   1. Web3 channel: WalletConnect with Polygon Smart Contract for Crypto Escrow (MATIC/USDT) [Yang]
 *   2. Web2 channel: Node.js Daraja API REST wrapper for M-Pesa mobile money Ledger Escrow [Yin]
 */

class PaymentService {
  final String backendApiUrl; // Malisafi Node.js Backend Host
  final String rpcUrl;        // Polygon RPC Provider (e.g. Infura/Alchemy)
  final String contractAddress; // Deployed MalisafiEscrow.sol Smart Contract address
  final String contractAbiJson; // Pre-compiled ABI for MalisafiEscrow.sol

  PaymentService({
    required this.backendApiUrl,
    required this.rpcUrl,
    required this.contractAddress,
    required this.contractAbiJson,
  });

  // ==========================================
  // CHANNEL A: WEB2 FIAT ESCROW (M-PESA DARAJA)
  // ==========================================

  /**
   * Triggers an M-Pesa STK Push via Malisafi Backend API.
   * Locks the funds dynamically in the Backend's Simulated Ledger state machine.
   * 
   * @param phoneNumber Kenyan format (e.g. 254712345678)
   * @param amount Amount in KES
   * @param listingId Unique ID of the ad
   */
  Future<Map<String, dynamic>> initiateMpesaEscrow({
    required String phoneNumber,
    required double amount,
    required String listingId,
    required String buyerId,
  }) async {
    final endpoint = Uri.parse("$backendApiUrl/api/escrow/mpesa/pay");
    
    try {
      final response = await http.post(
        endpoint,
        headers: {"Content-Type": "application/json"},
        body: jsonEncode({
          "phoneNumber": phoneNumber,
          "amount": amount,
          "listingId": listingId,
          "buyerId": buyerId,
        }),
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        final Map<String, dynamic> data = jsonDecode(response.body);
        print("M-Pesa STK Push Initiated. Ledger escrow marked as 'PENDING_LOCK': ${data['transactionId']}");
        return {
          "success": true,
          "transactionId": data["transactionId"],
          "message": "STK Push sent. Please check your phone for the PIN prompt."
        };
      } else {
        final error = jsonDecode(response.body);
        return {
          "success": false,
          "message": error["message"] ?? "Failed to initialize M-Pesa STK push"
        };
      }
    } catch (e) {
      return {
        "success": false,
        "message": "Network/Server error: $e"
      };
    }
  }

  // ==========================================
  // CHANNEL B: WEB3 CRYPTO ESCROW (POLYGON)
  // ==========================================

  /**
   * Interacts directly with the Polygon Smart Contract using Web3dart & WalletConnect.
   * Locks MATIC (or USDT) directly into MalisafiEscrow.sol
   * 
   * @param walletPrivateKey Hex-encoded private key (or bridged session credential via WalletConnect)
   * @param sellerAddress Address of the seller wallet
   * @param priceInWei Amount of MATIC (in Wei) to lock (1 MATIC = 10^18 Wei)
   * @param listingId Unique string representation of the item
   */
  Future<String> lockCryptoEscrow({
    required String walletPrivateKey,
    required String sellerAddress,
    required BigInt priceInWei,
    required String listingId,
  }) async {
    // 1. Establish connection to Polygon network RPC
    final httpClient = http.Client();
    final ethClient = Web3Client(rpcUrl, httpClient);

    try {
      // 2. Initialize credentials from connected wallet
      final credentials = EthPrivateKey.fromHex(walletPrivateKey);
      final myAddress = credentials.address;

      // 3. Parse the smart contract ABI and layout
      final contract = DeployedContract(
        ContractAbi.fromJson(contractAbiJson, 'MalisafiEscrow'),
        EthereumAddress.fromHex(contractAddress),
      );

      // 4. Retrieve contract functions
      final createEscrowFunction = contract.function('createEscrow');

      print("Preparing Web3 Escrow TX. Buyer: $myAddress, Seller: $sellerAddress, Price: $priceInWei Wei, Item: $listingId");

      // 5. Send transaction to contract
      final txHash = await ethClient.sendTransaction(
        credentials,
        Transaction.callContract(
          contract: contract,
          function: createEscrowFunction,
          parameters: [EthereumAddress.fromHex(sellerAddress), listingId],
          value: EtherAmount.fromBigInt(EtherUnit.wei, priceInWei),
        ),
        chainId: 137, // Polygon Mainnet (or 80002 for Amoy Testnet)
      );

      print("Transaction broadcasted successfully! Tx Hash: $txHash");

      // 6. Notify Malisafi node backend to poll this transaction hash
      await _notifyBackendOfCryptoEscrow(txHash: txHash, listingId: listingId);

      return txHash;
    } catch (e) {
      print("Error executing Web3 transaction: $e");
      rethrow;
    } finally {
      httpClient.close();
    }
  }

  /**
   * Informs backend of new crypto lock so it can index it and update the central database.
   */
  Future<void> _notifyBackendOfCryptoEscrow({
    required String txHash,
    required String listingId,
  }) async {
    final endpoint = Uri.parse("$backendApiUrl/api/escrow/crypto/register");
    try {
      await http.post(
        endpoint,
        headers: {"Content-Type": "application/json"},
        body: jsonEncode({
          "txHash": txHash,
          "listingId": listingId,
        }),
      );
    } catch (e) {
      print("Warning: Failed to auto-register txHash on Malisafi database. Backend will auto-index via smart contract events: $e");
    }
  }
}
