export const SOL_CODE = `// SPDX-License-Identifier: MIT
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
}`;

export const FLUTTER_MAP_CODE = `import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

/**
 * Malisafi Classifieds - MapViewScreen.dart
 * Displays geo-tagged classified listings on Google Maps with radius filtration.
 */
class MapViewScreen extends StatefulWidget {
  const MapViewScreen({Key? key}) : super(key: key);

  @override
  _MapViewScreenState createState() => _MapViewScreenState();
}

class _MapViewScreenState extends State<MapViewScreen> {
  GoogleMapController? _mapController;
  final Set<Marker> _markers = {};
  double _searchRadiusKm = 5.0;
  LatLng _userLocation = const LatLng(-1.2921, 36.8219); // Nairobi

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Malisafi - Near Me Market"),
        backgroundColor: Colors.orange.shade800,
      ),
      body: Stack(
        children: [
          GoogleMap(
            initialCameraPosition: CameraPosition(target: _userLocation, zoom: 12.5),
            markers: _markers,
            onMapCreated: (c) => _mapController = c,
          ),
          Positioned(
            top: 16.0,
            left: 16.0,
            right: 16.0,
            child: Slider(
              value: _searchRadiusKm,
              min: 1.0,
              max: 20.0,
              onChanged: (val) => setState(() => _searchRadiusKm = val),
            ),
          )
        ],
      ),
    );
  }
}`;

export const FLUTTER_PAYMENT_CODE = `import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:web3dart/web3dart.dart';

/**
 * Malisafi Classifieds - PaymentService.dart
 * Connects Web3 Wallet escrows (Polygon) with traditional mobile payment escrows (M-Pesa)
 */
class PaymentService {
  final String backendApiUrl;
  final String rpcUrl;
  final String contractAddress;
  final String contractAbiJson;

  PaymentService({
    required this.backendApiUrl,
    required this.rpcUrl,
    required this.contractAddress,
    required this.contractAbiJson,
  });

  Future<Map<String, dynamic>> initiateMpesaEscrow({
    required String phoneNumber,
    required double amount,
    required String listingId,
  }) async {
    final res = await http.post(
      Uri.parse("$backendApiUrl/api/escrow/mpesa/pay"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"phoneNumber": phoneNumber, "amount": amount, "listingId": listingId}),
    );
    return jsonDecode(res.body);
  }

  Future<String> lockCryptoEscrow({
    required String walletPrivateKey,
    required String sellerAddress,
    required BigInt priceInWei,
    required String listingId,
  }) async {
    final client = Web3Client(rpcUrl, http.Client());
    final creds = EthPrivateKey.fromHex(walletPrivateKey);
    final contract = DeployedContract(
      ContractAbi.fromJson(contractAbiJson, 'MalisafiEscrow'),
      EthereumAddress.fromHex(contractAddress),
    );
    return await client.sendTransaction(
      creds,
      Transaction.callContract(
        contract: contract,
        function: contract.function('createEscrow'),
        parameters: [EthereumAddress.fromHex(sellerAddress), listingId],
        value: EtherAmount.fromBigInt(EtherUnit.wei, priceInWei),
      ),
    );
  }
}`;

export const NODE_LISTING_CODE = `/**
 * Malisafi Classifieds - listingController.js
 * Handles geospatial listings search using 2dsphere index in MongoDB.
 */
exports.getNearbyListings = async (req, res) => {
  try {
    const { lat, lng, radiusKm = 5 } = req.query;
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusInMeters = parseFloat(radiusKm) * 1000;

    // Mongo query with $near operator
    const results = await Listing.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [longitude, latitude] },
          $maxDistance: radiusInMeters
        }
      }
    });

    return res.status(200).json({ success: true, results });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};`;

export const NODE_ESCROW_CODE = `/**
 * Malisafi Classifieds - escrowController.js
 * Indexes and acts upon transaction logs emitted by the Polygon blockchain.
 */
exports.startPolygonEventListener = (web3Instance, contractAddress, abi) => {
  const contract = new web3Instance.eth.Contract(abi, contractAddress);
  
  contract.events.FundLocked({ fromBlock: 'latest' })
    .on('data', async (event) => {
      const { txId, buyer, seller, amount, itemId } = event.returnValues;
      console.log(\`FundLocked Event logged for Listing #\${itemId}\`);
      
      await MongoEscrowTx.create({
        blockchainTxId: txId,
        buyerAddress: buyer,
        sellerAddress: seller,
        amount: web3Instance.utils.fromWei(amount, 'ether'),
        listingId: itemId,
        state: 'Locked'
      });
    });
};`;
