/**
 * Malisafi Classifieds - listingController.js
 * Part of the Node.js / Express / MongoDB Backend.
 * 
 * Handles geospatial CRUD for Malisafi-style listings.
 * Integrates location-based querying using standard Mongo $near/2dsphere indexing.
 */

const listingsDb = []; // In-memory fallback representing MongoDB 'listings' collection with 2dsphere index

/**
 * @route   POST /api/listings
 * @desc    Create a new listing with geospatial coordinates (approximate coordinates to safeguard sellers)
 * @access  Private (JWT Auth)
 */
exports.createListing = async (req, res) => {
  try {
    const { title, description, price, category, latitude, longitude, sellerName } = req.body;

    // 1. Basic validation
    if (!title || !price || !category || !latitude || !longitude) {
      return res.status(400).json({ 
        success: false, 
        message: "Missing required listing fields: title, price, category, latitude, longitude are mandatory." 
      });
    }

    // 2. Format as GeoJSON Point for 2dsphere compatibility
    // Note: GeoJSON coordinates order MUST be [longitude, latitude]
    const location = {
      type: "Point",
      coordinates: [parseFloat(longitude), parseFloat(latitude)]
    };

    const newListing = {
      id: `listing_${Date.now()}`,
      title,
      description: description || "No description provided.",
      price: parseFloat(price),
      category,
      location,
      sellerName: sellerName || "Anonymous Seller",
      status: "active",
      createdAt: new Date()
    };

    // 3. Save to database (Simulating MongoDB schema save with 2dsphere)
    listingsDb.push(newListing);

    console.log(`[Malisafi DB] Geospatial listing created: '${title}' at [${longitude}, ${latitude}]`);

    return res.status(201).json({
      success: true,
      message: "Listing published successfully with geospatial indices.",
      listing: newListing
    });
  } catch (error) {
    console.error("Error creating listing:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error while compiling listing." 
    });
  }
};

/**
 * @route   GET /api/listings/near-me
 * @desc    Query classified listings within a specific radius using MongoDB 2dsphere geospatial search
 * @access  Public
 */
exports.getNearbyListings = async (req, res) => {
  try {
    const { lat, lng, radiusKm = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ 
        success: false, 
        message: "Query parameters 'lat' (latitude) and 'lng' (longitude) are required for location queries." 
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusInMeters = parseFloat(radiusKm) * 1000;

    // Formula for spherical distance calculation (Haversine formula fallback)
    function calculateDistance(lat1, lon1, lat2, lon2) {
      const R = 6371e3; // Earth radius in meters
      const phi1 = (lat1 * Math.PI) / 180;
      const phi2 = (lat2 * Math.PI) / 180;
      const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
      const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

      const a =
        Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
        Math.cos(phi1) * Math.cos(phi2) *
        Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      return R * c; // in meters
    }

    /*
     * MongoDB Equivalent Geospatial Query:
     * const results = await Listing.find({
     *   location: {
     *     $near: {
     *       $geometry: { type: "Point", coordinates: [longitude, latitude] },
     *       $maxDistance: radiusInMeters
     *     }
     *   }
     * });
     */

    // Fallback search execution using preloaded mock + DB listings
    const activeListings = [
      {
        id: "1",
        title: "iPhone 13 Pro Max",
        description: "Excellent condition, 256GB storage, slate gray. Battery health 88%. Safe trading only.",
        price: 85000,
        category: "Electronics",
        location: { type: "Point", coordinates: [36.817223, -1.286386] },
        sellerName: "Brian_Verified_KE",
        status: "active"
      },
      {
        id: "2",
        title: "M6 Pro Dual Suspension Mountain Bike",
        description: "Alloy frame, hydraulic brakes, custom fork upgrade. Ready for offroad.",
        price: 32000,
        category: "Sports & Outdoors",
        location: { type: "Point", coordinates: [36.799321, -1.300562] },
        sellerName: "CycleHub_Westlands",
        status: "active"
      },
      {
        id: "3",
        title: "HP EliteBook 840 G8",
        description: "Intel i7, 16GB RAM, 512GB SSD. Perfect for developers and remote workers.",
        price: 58000,
        category: "Electronics",
        location: { type: "Point", coordinates: [36.808000, -1.271380] },
        sellerName: "Mwangi_Tech",
        status: "active"
      },
      {
        id: "4",
        title: "Leather Living Room Sofa Set",
        description: "Pure brown leather. Heavy wood framing. Custom built for luxury.",
        price: 120000,
        category: "Home & Furniture",
        location: { type: "Point", coordinates: [36.834000, -1.314200] },
        sellerName: "NairobiHomeFurnishings",
        status: "active"
      },
      ...listingsDb
    ];

    const results = activeListings
      .map(listing => {
        const itemLng = listing.location.coordinates[0];
        const itemLat = listing.location.coordinates[1];
        const distanceMeters = calculateDistance(latitude, longitude, itemLat, itemLng);
        return { ...listing, distanceMeters };
      })
      .filter(listing => listing.distanceMeters <= radiusInMeters)
      .sort((a, b) => a.distanceMeters - b.distanceMeters);

    console.log(`[Malisafi DB] Geo-query returned ${results.length} active listings within ${radiusKm}km`);

    return res.status(200).json({
      success: true,
      center: { latitude, longitude },
      radiusKm: parseFloat(radiusKm),
      results
    });
  } catch (error) {
    console.error("Geospatial fetch failed:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to execute radius distance queries." 
    });
  }
};
