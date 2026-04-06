const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const btn = document.getElementById("search-btn");
const status = document.getElementById("status");
const results = document.getElementById("results");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) return;

  // Show loading state
  btn.disabled = true;
  results.innerHTML = "";
  showStatus(`<span class="spinner"></span> Searching restaurants in "${city}"...`);

  try {
    const res = await fetch(`/api/restaurants?city=${encodeURIComponent(city)}`);
    const data = await res.json();

    if (!res.ok) {
      showStatus(data.error || "Something went wrong.", true);
      return;
    }

    if (data.restaurants.length === 0) {
      showStatus(`No restaurants found in "${city}". Try another city.`);
      return;
    }

    hideStatus();
    renderResults(data);
  } catch (err) {
    showStatus("Network error. Please try again.", true);
  } finally {
    btn.disabled = false;
  }
});

function renderResults(data) {
  const summary = document.createElement("p");
  summary.className = "result-summary";
  summary.textContent = `Showing ${data.restaurants.length} of ${data.total.toLocaleString()} restaurants in ${data.city}`;
  results.appendChild(summary);

  data.restaurants.forEach((r) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${r.image_url ? `<img class="card-img" src="${r.image_url}" alt="${escapeHtml(r.name)}" loading="lazy" />` : ""}
      <div class="card-body">
        <div class="card-name">
          <a href="${r.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.name)}</a>
        </div>
        <div class="card-meta">
          <span class="stars">${renderStars(r.rating)}</span>
          <span class="rating">${r.rating}</span>
          <span>(${r.review_count} reviews)</span>
          ${r.price ? `<span>${r.price}</span>` : ""}
        </div>
        <div class="card-address">${escapeHtml(r.address)}</div>
        <div class="card-coords">${r.coordinates.latitude.toFixed(5)}, ${r.coordinates.longitude.toFixed(5)}</div>
        ${r.categories.length ? `<div class="card-categories">${r.categories.map((c) => `<span class="tag">${escapeHtml(c)}</span>`).join("")}</div>` : ""}
      </div>
    `;
    results.appendChild(card);
  });
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return "\u2605".repeat(full) + (half ? "\u00BD" : "") + "\u2606".repeat(empty);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showStatus(msg, isError = false) {
  status.hidden = false;
  status.className = `status${isError ? " error" : ""}`;
  status.innerHTML = msg;
}

function hideStatus() {
  status.hidden = true;
  status.innerHTML = "";
}
