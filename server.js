require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const YELP_API_KEY = process.env.YELP_API_KEY;

if (!YELP_API_KEY) {
  console.error("Missing YELP_API_KEY in environment variables.");
  process.exit(1);
}

app.use(express.static(path.join(__dirname, "public")));

// Proxy endpoint to search Yelp restaurants
app.get("/api/restaurants", async (req, res) => {
  const { city } = req.query;

  if (!city || !city.trim()) {
    return res.status(400).json({ error: "City is required." });
  }

  const sanitizedCity = city.trim().slice(0, 100);

  try {
    const params = new URLSearchParams({
      location: sanitizedCity,
      term: "restaurants",
      limit: "20",
      sort_by: "best_match",
      radius: "8047", // ~5 miles in meters
    });

    const response = await fetch(
      `https://api.yelp.com/v3/businesses/search?${params}`,
      {
        headers: {
          Authorization: `Bearer ${YELP_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const message =
        errorBody?.error?.description || `Yelp API error: ${response.status}`;
      return res.status(response.status).json({ error: message });
    }

    const data = await response.json();

    const restaurants = data.businesses.map((biz) => ({
      name: biz.name,
      rating: biz.rating,
      review_count: biz.review_count,
      address: biz.location.display_address.join(", "),
      coordinates: {
        latitude: biz.coordinates.latitude,
        longitude: biz.coordinates.longitude,
      },
      image_url: biz.image_url,
      url: biz.url,
      price: biz.price || null,
      categories: biz.categories.map((c) => c.title),
      phone: biz.display_phone || null,
    }));

    res.json({
      total: data.total,
      city: sanitizedCity,
      restaurants,
    });
  } catch (err) {
    console.error("Error fetching from Yelp:", err.message);
    res.status(500).json({ error: "Failed to fetch restaurant data." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
