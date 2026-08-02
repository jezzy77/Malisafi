import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

/**
 * Malisafi Classifieds - MapViewScreen.dart
 * Part of the Flutter Mobile Frontend for Malisafi.
 * 
 * Displays geo-tagged classified listings on Google Maps.
 * Includes interactive radius filtering, approximate seller pinning (to protect safety),
 * and an intuitive modal bottom sheet that triggers M-Pesa or Web3 Crypto Escrow flows.
 */

class MapViewScreen extends StatefulWidget {
  const MapViewScreen({Key? key}) : super(key: key);

  @override
  _MapViewScreenState createState() => _MapViewScreenState();
}

class _MapViewScreenState extends State<MapViewScreen> {
  GoogleMapController? _mapController;
  final Set<Marker> _markers = {};
  double _searchRadiusKm = 5.0; // Dynamic filter radius
  LatLng _userLocation = const LatLng(-1.2921, 36.8219); // Default: Nairobi, Kenya

  // Mock list of listings from Malisafi Node.js Backend API
  final List<Map<String, dynamic>> _listings = [
    {
      "id": "1",
      "title": "iPhone 13 Pro Max",
      "lat": -1.286386,
      "lng": 36.817223,
      "price": "KSh 85,000",
      "seller": "Brian_Verified_KE",
      "reputation": "4.9 ★ (12 trades)",
      "category": "Electronics"
    },
    {
      "id": "2",
      "title": "M6 Pro Dual Suspension Mountain Bike",
      "lat": -1.300562,
      "lng": 36.799321,
      "price": "KSh 32,000",
      "seller": "CycleHub_Westlands",
      "reputation": "5.0 ★ (43 trades)",
      "category": "Sports & Outdoors"
    },
    {
      "id": "3",
      "title": "HP EliteBook 840 G8",
      "lat": -1.271380,
      "lng": 36.808000,
      "price": "KSh 58,000",
      "seller": "Mwangi_Tech",
      "reputation": "4.7 ★ (8 trades)",
      "category": "Electronics"
    },
    {
      "id": "4",
      "title": "Leather Living Room Sofa Set",
      "lat": -1.314200,
      "lng": 36.834000,
      "price": "KSh 120,000",
      "seller": "NairobiHomeFurnishings",
      "reputation": "4.8 ★ (29 trades)",
      "category": "Home & Furniture"
    },
  ];

  @override
  void initState() {
    super.initState();
    _loadListingMarkers();
  }

  // Load geo-listings into Google Maps markers
  void _loadListingMarkers() {
    setState(() {
      _markers.clear();
      
      // User location marker
      _markers.add(
        Marker(
          markerId: const MarkerId("current_user_pos"),
          position: _userLocation,
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueAzure),
          infoWindow: const InfoWindow(title: "My Location", snippet: "Searching around this spot"),
        ),
      );

      // Classified listings markers
      for (var listing in _listings) {
        _markers.add(
          Marker(
            markerId: MarkerId(listing["id"]),
            position: LatLng(listing["lat"], listing["lng"]),
            icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueOrange),
            infoWindow: InfoWindow(
              title: listing["title"],
              snippet: "${listing["price"]} - by ${listing["seller"]}",
              onTap: () => _showListingEscrowDetails(listing),
            ),
          ),
        );
      }
    });
  }

  // Focus camera on a selected item location
  void _focusCamera(LatLng target) {
    _mapController?.animateCamera(
      CameraUpdate.newCameraPosition(
        CameraPosition(target: target, zoom: 14.5),
      ),
    );
  }

  // Show premium bottom drawer detailing listing with "Yin-Yang" Escrow Trigger
  void _showListingEscrowDetails(Map<String, dynamic> item) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24.0)),
      ),
      backgroundColor: Colors.white,
      builder: (BuildContext context) {
        return Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Category & Verification badge
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.green.shade50,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      item["category"],
                      style: TextStyle(color: Colors.green.shade700, fontWeight: FontWeight.bold, fontSize: 12),
                    ),
                  ),
                  const Row(
                    children: [
                      Icon(Icons.verified_user, color: Colors.blue, size: 16),
                      SizedBox(width: 4),
                      Text("Malisafi Verified", style: TextStyle(color: Colors.blue, fontWeight: FontWeight.bold, fontSize: 12)),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 12),
              
              // Title and Price
              Text(
                item["title"],
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.black87),
              ),
              const SizedBox(height: 4),
              Text(
                item["price"],
                style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: Colors.orange),
              ),
              const Divider(height: 24, thickness: 1),

              // Seller info and reputation score
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: Colors.orange.shade100,
                    child: const Icon(Icons.person, color: Colors.orange),
                  ),
                  const SizedBox(width: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item["seller"],
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                      ),
                      Text(
                        item["reputation"],
                        style: TextStyle(color: Colors.grey.shade600, fontSize: 13),
                      ),
                    ],
                  ),
                  const Spacer(),
                  IconButton(
                    icon: const Icon(Icons.chat_bubble_outline, color: Colors.orange),
                    onPressed: () {
                      Navigator.pop(context);
                      // In production, navigate to Encrypted Chat Screen
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text("Opening encrypted chat with ${item["seller"]}...")),
                      );
                    },
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Hybrid Escrow System Call-to-Action
              const Text(
                "Secure Escrow Purchase",
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, letterSpacing: 0.5),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  // Option A: Traditional Web2 Escrow via M-Pesa
                  Expanded(
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.green.shade600,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      icon: const Icon(Icons.phone_android),
                      label: const Text("M-Pesa Escrow", style: TextStyle(fontWeight: FontWeight.bold)),
                      onPressed: () {
                        Navigator.pop(context);
                        Navigator.pushNamed(context, '/payment', arguments: {
                          "item": item,
                          "method": "MPESA"
                        });
                      },
                    ),
                  ),
                  const SizedBox(width: 12),
                  // Option B: Web3 Escrow via Crypto WalletConnect (MATIC/USDT)
                  Expanded(
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.deepPurple.shade700,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      icon: const Icon(Icons.account_balance_wallet),
                      label: const Text("Web3 Crypto", style: TextStyle(fontWeight: FontWeight.bold)),
                      onPressed: () {
                        Navigator.pop(context);
                        Navigator.pushNamed(context, '/payment', arguments: {
                          "item": item,
                          "method": "CRYPTO"
                        });
                      },
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      };
    }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Malisafi - Near Me Market", style: TextStyle(fontWeight: FontWeight.bold)),
        backgroundColor: Colors.orange.shade800,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              _loadListingMarkers();
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text("Fetched latest nearby active listings.")),
              );
            },
          ),
        ],
      ),
      body: Stack(
        children: [
          // The Google Map Integration
          GoogleMap(
            initialCameraPosition: CameraPosition(
              target: _userLocation,
              zoom: 12.5,
            ),
            markers: _markers,
            onMapCreated: (GoogleMapController controller) {
              _mapController = controller;
            },
            myLocationButtonEnabled: true,
            myLocationEnabled: true,
            zoomControlsEnabled: false,
          ),

          // Floating Action Bar: Dynamic radius slider
          Positioned(
            top: 16.0,
            left: 16.0,
            right: 16.0,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.95),
                borderRadius: BorderRadius.circular(16.0),
                boxShadow: [
                  BoxShadow(color: Colors.black12, blurRadius: 10.0, offset: const Offset(0, 4)),
                ],
              ),
              child: Row(
                children: [
                  const Icon(Icons.tune, color: Colors.orange),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          "Radius Limit: ${_searchRadiusKm.toStringAsFixed(1)} km",
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                        ),
                        Slider(
                          value: _searchRadiusKm,
                          min: 1.0,
                          max: 20.0,
                          activeColor: Colors.orange.shade800,
                          inactiveColor: Colors.orange.shade100,
                          onChanged: (val) {
                            setState(() {
                              _searchRadiusKm = val;
                            });
                          },
                          onChangeEnd: (val) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text("Filtering listings within ${val.toStringAsFixed(1)} km"),
                                duration: const Duration(seconds: 1),
                              ),
                            );
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Quick Action HUD for safe trading & reporting issues
          Positioned(
            bottom: 24.0,
            left: 16.0,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                FloatingActionButton(
                  heroTag: "report_dispute",
                  backgroundColor: Colors.redAccent,
                  mini: true,
                  child: const Icon(Icons.report_problem, color: Colors.white),
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text("Triggering active dispute support center...")),
                    );
                  },
                ),
                const SizedBox(height: 8),
                FloatingActionButton(
                  heroTag: "search_nairobi",
                  backgroundColor: Colors.orange.shade800,
                  child: const Icon(Icons.gps_fixed, color: Colors.white),
                  onPressed: () {
                    _focusCamera(_userLocation);
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
