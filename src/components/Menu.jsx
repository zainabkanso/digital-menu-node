
import { useState, useEffect } from "react";
import MenuCard from "./MenuCard";
import "./Menu.css";

// Backend API
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ========== BACKEND BASE URL ==========
// Remove /api to access uploaded images
const BACKEND_URL = API_URL.replace(/\/api\/?$/, "");

// Category icons
const icons = {
  food: "bi-egg-fried",
  drinks: "bi-cup-straw",
  desserts: "bi-cake2"
};

function Menu() {

  // ========== STATES ==========

  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========== GET CATEGORIES FROM MONGODB ==========

  useEffect(() => {
    let ignore = false;

    const getCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories`);

        if (!response.ok) {
          throw new Error("Cannot load categories");
        }

        const data = await response.json();

        if (!ignore) {
          setCategories([
            { name: "All", slug: "all" }, //zdt option l all 
            ...data // hon yaani am o3rod drinks ..
          ]);
        }

      } catch (error) {
        console.error(error);
      }
    };

    getCategories();

    return () => {
      ignore = true;
    };
  }, []);

  
 // ========== GET MENU ITEMS FROM MONGODB ==========
useEffect(() => {
  let ignore = false;
  let isFetching = false;

  const controller = new AbortController();

  const getMenuItems = async (isInitialLoad = false) => {
    // Prevent overlapping requests
    if (isFetching) return;

    isFetching = true;

    // Show loading only for initial fetch
    if (isInitialLoad) {
      setLoading(true);
      setError("");
    }

    try {
      // Create URL parameters
      const params = new URLSearchParams();

      if (selectedCategory !== "all") {
        params.set("category", selectedCategory);
      }

      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      }

      // Send GET request to Node.js
      const response = await fetch(
        `${API_URL}/items?${params.toString()}`,
        { signal: controller.signal } //nlghi l fetch eza m elo aaze
      );

      if (!response.ok) {
        throw new Error("Cannot load menu items");
      }

      const data = await response.json();

      // Convert MongoDB data to MenuCard format
      if (!ignore) {
        setMenuItems(
          data.map((item) => ({
            ...item,
            id: item._id,
            category: item.category?.name || "",

            // Convert image path to full backend URL
            image: item.image?.startsWith("/uploads/")
              ? `${BACKEND_URL}${item.image}`
              : item.image || "",
          }))
        );

        setError("");
      }

    } catch (error) {
      if (!ignore && error.name !== "AbortError") {
        console.error(error);

        if (isInitialLoad) {
          setError("Failed to load menu items.");
          setMenuItems([]);
        }
      }

    } finally {
      isFetching = false;

      if (!ignore && isInitialLoad) {
        setLoading(false);
      }
    }
  };

  // ========== INITIAL FETCH ==========
  getMenuItems(true);

  // ========== AUTO REFRESH EVERY 5 SECONDS ==========
  const intervalId = setInterval(() => {
    getMenuItems(false);
  }, 5000);

  // ========== CLEANUP ==========
  return () => {
    ignore = true;
    clearInterval(intervalId);
    controller.abort();
  };

}, [selectedCategory, searchTerm]);


  // ========== JSX ==========

  return (
    <section className="crave-menu" id="menu">
      <div className="container">

        {/* MENU HEADER */}
        <div className="menu-header">
          <div>
            <h2>
              Our <span>Menu</span>
            </h2>

            <p>
              Discover delicious bites, refreshing drinks,
              and sweet treats.
            </p>
          </div>

          {/* SEARCH BAR */}
          <div className="menu-search">
            <i className="bi bi-search"></i>

            <input
              type="text"
              placeholder="Search menu items..."
              aria-label="Search menu items"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
{console.log("CATEGORIES:", categories)}
        {/* CATEGORIES */}
        <div className="menu-categories">

          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              className={`category-btn ${
                selectedCategory === category.slug
                  ? "active"
                  : ""
              }`}
              onClick={() => setSelectedCategory(category.slug)}
            >
              <i
                className={`bi ${
                  icons[category.slug] || "bi-grid"
                }`}
              ></i>

              {category.name}
            </button>
          ))}

        </div>

        {/* MENU CARDS */}

        {loading ? (
          <div className="menu-empty">
            <p>Loading menu items...</p>
          </div>

        ) : error ? (
          <div className="menu-empty">
            <p>{error}</p>
          </div>

        ) : 
menuItems.length > 0 ? (
          <div className="row g-4">
            {menuItems.map((item) => (
              <MenuCard
                key={item._id}
                item={item}
              />
            ))}

          </div>

        ) : (
          <div className="menu-empty">
            <i className="bi bi-search"></i>
            <h4>No items found</h4>
            <p>Try another search or category.</p>
          </div>
        )}

      </div>
    </section>
  );
}

export default Menu;
