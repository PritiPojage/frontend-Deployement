
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const destinationImages = {
  bali: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85",
  manali: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85",
  rajasthan: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85",
  default: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85",
};

function getType(name, country) {
  const place = `${name} ${country}`.toLowerCase();

  if (place.includes("bali") || place.includes("beach") ||
      place.includes("goa")) return "Beach";

  if (place.includes("rajasthan") || place.includes("city") ||
      place.includes("jaipur")) return "City";

  if (place.includes("manali") || place.includes("mountain") ||
      place.includes("shimla")) return "Mountain";

  return "Adventure";
}

function getImage(name) {
  const place = name.toLowerCase();

  if (place.includes("bali")) return destinationImages.bali;
  if (place.includes("manali")) return destinationImages.manali;
  if (place.includes("rajasthan")) return destinationImages.rajasthan;

  return destinationImages.default;
}

function Destinations({ isAuthenticated, isAdmin }) {
  const [trips, setTrips] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingDestination, setEditingDestination] = useState(null);
  const formRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    country: "",
    duration: "",
    budget: "",
  });

  const fetchDestinations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/destinations");
      const data = response.data;

      setTrips(Array.isArray(data) ? data : data.value || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await api.get("/destinations/summary");
      const data = response.data;

      setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    fetchDestinations();
    fetchSummary();
  }, [isAuthenticated]);

  useEffect(() => {
    if (showForm && editingDestination) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showForm, editingDestination]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (editingDestination && !isAdmin) {
      setError("Only admins can update destinations.");
      return;
    }

    try {
      const payload = {
        ...formData,
        duration: Number(formData.duration),
        budget: Number(formData.budget),
      };
      const response = editingDestination
        ? await api.put(`/destinations/${editingDestination.id}`, payload)
        : await api.post("/destinations", payload);
      const data = response.data;

      setMessage(
        data.message ||
          (editingDestination
            ? "Destination updated successfully!"
            : "Destination added successfully!")
      );

      setFormData({
        name: "",
        country: "",
        duration: "",
        budget: "",
      });
      setEditingDestination(null);

      await fetchDestinations();
      await fetchSummary();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async (destination) => {
    if (!isAdmin) {
      setError("Only admins can delete destinations.");
      return;
    }

    if (!window.confirm(`Delete ${destination.name}?`)) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await api.delete(`/destinations/${destination.id}`);
      setMessage(response.data?.message || "Destination deleted successfully!");
      await fetchDestinations();
      await fetchSummary();
    } catch (err) {
      setError(
        err.response?.data?.error || err.response?.data?.message || err.message
      );
    }
  };

  const startUpdate = (destination) => {
    setEditingDestination(destination);
    setFormData({
      name: destination.name || "",
      country: destination.country || "",
      duration: destination.duration ?? "",
      budget: destination.budget ?? "",
    });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const filteredTrips = trips.filter((trip) => {
    const name = (trip.name || "").toLowerCase();
    const country = (trip.country || "").toLowerCase();

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      country.includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      getType(trip.name || "", trip.country || "") === filter;

    return matchesSearch && matchesFilter;
  });

  if (!isAuthenticated) {
    return (
      <main className="destinations-page">
        <section className="destination-list-section">
          <p className="destination-subheading" role="status">
           Log in to explore amazing destinations and plan your next adventure!.
          </p>
          <Link to="/login" className="tool-toggle">
            Login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="destinations-page">

      {/* Destination banner */}
      <section className="destinations-banner">
        <div className="destination-banner-content">
          <h1>Discover Amazing Destinations</h1>
          <p>Explore beautiful places and create unforgettable memories.</p>
        </div>
      </section>

      {/* Compact database tools */}
      <section className="destination-tools">

        <button
          className="tool-toggle"
          onClick={() => setShowSummary(!showSummary)}
        >
          {showSummary ? "− Hide Summary" : "+ View Destination Summary"}
        </button>

        {showSummary && (
          <div className="destination-summary">
            <h2>Destination Summary</h2>

            {summary ? (
              <div className="summary-grid">
                <p>Total Destinations: <strong>{summary.total_destinations}</strong></p>
                <p>Average Duration: <strong>{summary.average_duration} days</strong></p>
                <p>Minimum Duration: <strong>{summary.minimum_duration}</strong></p>
                <p>Maximum Duration: <strong>{summary.maximum_duration}</strong></p>
              </div>
            ) : (
              <p>Summary unavailable.</p>
            )}
          </div>
        )}

        <button
          className="tool-toggle"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setEditingDestination(null);
            } else {
              setEditingDestination(null);
              setFormData({
                name: "",
                country: "",
                duration: "",
                budget: "",
              });
              setShowForm(true);
            }
          }}
        >
          {showForm
            ? editingDestination
              ? "− Close Update Destination"
              : "− Close Add Destination"
            : "+ Add New Destination"}
        </button>

        {showForm && (
          <div className="add-destination" ref={formRef}>
            <h2>{editingDestination ? "Update destination" : "Add a Destination"}</h2>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Destination name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />

              <input
                type="text"
                placeholder="Country"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
                required
              />

              <input
                type="number"
                placeholder="Duration in days"
                min="1"
                value={formData.duration}
                onChange={(e) =>
                  setFormData({ ...formData, duration: e.target.value })
                }
                required
              />

              <input
                type="number"
                placeholder="Budget"
                min="0"
                step="0.01"
                value={formData.budget}
                onChange={(e) =>
                  setFormData({ ...formData, budget: e.target.value })
                }
                required
              />

              <button type="submit">
                {editingDestination ? "Save Changes" : "Save Destination"}
              </button>
            </form>

            {message && <p className="success-message">{message}</p>}
          </div>
        )}

        {error && <p className="error-message">{error}</p>}

      </section>

      {/* Destination heading */}
      <section className="destination-list-section">
        <h2 className="destination-heading">Explore Our Destinations</h2>
        <p className="destination-subheading">
          Find the perfect destination for your next journey.
        </p>

        {/* Search */}
        <div className="destination-search">
          <input
            type="text"
            placeholder="Search destination or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="filters">
          {["All", "Beach", "Mountain", "City", "Adventure"].map((type) => (
            <button
              key={type}
              className={filter === type ? "filter active-filter" : "filter"}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Cards */}
        {loading ? (
          <p className="loading-message">Loading destinations...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <div className="destination-grid">
            {filteredTrips.map((trip) => {
              const type = getType(trip.name || "", trip.country || "");

              return (
                <article className="destination-card" key={trip.id}>
                  <img
                    src={getImage(trip.name || "")}
                    alt={trip.name}
                  />

                  <div className="card-content">
                    <span className="trip-type">{type}</span>

                    <h3>{trip.name}</h3>

                    <p>📍 {trip.country}</p>

                    <p>▣ {trip.duration} days</p>

                    <div className="price-row">
                      <strong>
                        ₹{Number(trip.budget).toLocaleString("en-IN")}
                      </strong>

                      <a href="/contact" className="text-link">
                        Enquire →
                      </a>
                    </div>

                    {isAdmin && (
                      <div className="destination-card-actions">
                        <button
                          className="destination-action"
                          type="button"
                          onClick={() => startUpdate(trip)}
                        >
                          Update Destination
                        </button>
                        <button
                          className="destination-action destination-delete"
                          type="button"
                          onClick={() => handleDelete(trip)}
                        >
                          Delete Destination
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}

            {filteredTrips.length === 0 && (
              <p className="empty-message">
                No destinations found. Try another search.
              </p>
            )}
          </div>
        )}
      </section>

    </main>
  );
}

export default Destinations;
