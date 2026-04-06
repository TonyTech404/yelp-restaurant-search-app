export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/restaurants") {
      return handleSearch(url, env);
    }

    // All other requests are served by the static assets (configured in wrangler.toml)
    return new Response("Not Found", { status: 404 });
  },
};

async function handleSearch(url, env) {
  const city = url.searchParams.get("city");

  if (!city || !city.trim()) {
    return json({ error: "City is required." }, 400);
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
          Authorization: `Bearer ${env.YELP_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const message =
        errorBody?.error?.description || `Yelp API error: ${response.status}`;
      return json({ error: message }, response.status);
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

    return json({
      total: data.total,
      city: sanitizedCity,
      restaurants,
    });
  } catch (err) {
    return json({ error: "Failed to fetch restaurant data." }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
