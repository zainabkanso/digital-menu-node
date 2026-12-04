import { useEffect, useState } from "react";
import EditProduct from "./EditProduct";

// Backend API
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const BACKEND_URL = API_URL.replace(/\/api\/?$/, "");

function ManageMenu() {
  // ========== STATES ==========
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========== EDIT PRODUCT STATE ==========
  const [editingItem, setEditingItem] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [success, setSuccess] = useState("");

  // ========== DELETE PRODUCT STATE ==========
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  // ========== AVAILABILITY STATE ==========
  const [updatingId, setUpdatingId] = useState(null);
  const [availabilityError, setAvailabilityError] = useState("");

  // ========== GET PRODUCTS FROM MONGODB ==========
  useEffect(() => {
    let ignore = false;

    const getProducts = async () => {
      try {
        setLoading(true);
        setError("");

        // Send GET request to Backend
        const response = await fetch(`${API_URL}/items`);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        // Format products for Admin Dashboard
        const formattedProducts = data.map((item) => ({
          ...item,

          // Convert MongoDB _id to id
          id: item._id,

          // Get category name
          category: item.category?.name || "Uncategorized",

          // Keep category slug for editing
          categorySlug: item.category?.slug || "",

          // Convert image path to full URL
          image: item.image?.startsWith("/uploads/")
            ? `${BACKEND_URL}${item.image}`
            : item.image || "",
        }));

        if (!ignore) {
          setMenuItems(formattedProducts);
        }
      } catch (error) {
        if (!ignore) {
          console.error(error);
          setError("Failed to load products.");
          setMenuItems([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    getProducts();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // ========== HANDLE DELETE PRODUCT ==========
  const handleDelete = async (item) => {
    // ========== CONFIRM DELETION ==========
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`,
    );

    // Stop if the admin clicks Cancel
    if (!confirmed) {
      return;
    }

    setDeletingId(item._id);
    setDeleteError("");
    setSuccess("");

    try {
      // ========== SEND DELETE REQUEST ==========
      const response = await fetch(`${API_URL}/items/${item._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete product");
      }

      // ========== UPDATE PRODUCT LIST ==========
      // Remove deleted item from React State
      setMenuItems((prevItems) =>
        prevItems.filter((product) => product._id !== item._id),
      );

      // ========== SUCCESS MESSAGE ==========
      setSuccess(data.message || "Product deleted successfully!");
    } catch (error) {
      console.error("Error deleting product:", error);

      setDeleteError(error.message || "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  // ========== HANDLE PRODUCT AVAILABILITY ==========
  const handleAvailability = async (item) => {
    setUpdatingId(item._id);
    setAvailabilityError("");
    setSuccess("");

    try {
      // Toggle availability
      const newAvailability = !item.available;

      // Send PATCH request to Backend
      const response = await fetch(
        `${API_URL}/items/${item._id}/availability`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            available: newAvailability,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update availability");
      }

      // ========== UPDATE REACT STATE ==========
      setMenuItems((prevItems) =>
        prevItems.map((product) =>
          product._id === item._id
            ? { ...product, available: data.item.available }
            : product,
        ),
      );

      setSuccess("Availability updated successfully!");
    } catch (error) {
      console.error(error);
      setAvailabilityError(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="admin-manage-menu">
      {/* ========== PAGE HEADER ========== */}
      <div className="admin-section-heading">
       

        {/* Add Product Navigation */}
        <button
          className="admin-add-btn"
          type="button"
          onClick={() => {
            window.location.href = "?admin=1&page=add-product";
          }}
        >
          <i className="bi bi-plus-lg"></i>
          Add Product
        </button>
      </div>

      {/* ========== PRODUCTS CONTAINER ========== */}
      <div className="admin-menu-panel">
        {/* Search and Filter - UI Only */}
        <div className="admin-menu-toolbar">
          <div className="admin-search">
            <i className="bi bi-search"></i>

            <input
              type="text"
              placeholder="Search products..."
              aria-label="Search products"
              disabled
            />
          </div>

          <select
            className="admin-category-select"
            aria-label="Filter category"
            disabled
          >
            <option>All Categories</option>
            <option>Food</option>
            <option>Drinks</option>
            <option>Desserts</option>
          </select>
        </div>

        {/* ========== PRODUCTS TABLE ========== */}
        <div className="table-responsive">
          <table className="table admin-menu-table align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading products...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5">{error}</td>
                </tr>
              ) : menuItems.length === 0 ? (
                <tr>
                  <td colSpan="5">No products found.</td>
                </tr>
              ) : (
                menuItems.map((item) => (
                  <tr key={item._id}>
                    {/* Product Image and Name */}
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            width="60"
                            height="60"
                            style={{
                              objectFit: "cover",
                              borderRadius: "8px",
                            }}
                          />
                        ) : (
                          <div
                            className="d-flex align-items-center justify-content-center"
                            style={{
                              width: "60px",
                              height: "60px",
                            }}
                          >
                            <i className="bi bi-image fs-3"></i>
                          </div>
                        )}

                        <span className="fw-semibold">{item.name}</span>
                      </div>
                    </td>

                    {/* Category */}
                    <td>{item.category}</td>

                    {/* Price */}
                    <td>${Number(item.price).toFixed(2)}</td>

                    {/* Availability */}
                    <td>
                      <span
                        className={`badge ${
                          item.available ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      {/* Edit Product */}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => {
                          setSuccess("");
                          setEditingItem(item);
                        }}
                      >
                        Edit
                      </button>

                      {/* ========== DELETE PRODUCT ========== */}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(item)}
                        disabled={deletingId !== null}
                      >
                        {deletingId === item._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                    {/* ========== PRODUCT AVAILABILITY ========== */}
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          item.available ? "btn-success" : "btn-secondary"
                        }`}
                        onClick={() => handleAvailability(item)}
                        disabled={updatingId !== null}
                        title="Click to change availability"
                      >
                        {updatingId === item._id
                          ? "Updating..."
                          : item.available
                            ? "Available"
                            : "Unavailable"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========== SUCCESS MESSAGE ========== */}
      {success && (
        <div className="alert alert-success mt-3" role="status">
          {success}
        </div>
      )}
      {/* ========== DELETE ERROR MESSAGE ========== */}
      {deleteError && (
        <div className="alert alert-danger mt-3" role="alert">
          {deleteError}
        </div>
      )}
{/* ========== AVAILABILITY ERROR MESSAGE ========== */}
{availabilityError && (
  <div className="alert alert-danger mt-3" role="alert">
    {availabilityError}
  </div>
)}
      {/* ========== EDIT PRODUCT DIALOG ========== */}
      {editingItem && ( //Conditional Rendering
        <EditProduct
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaved={(message) => {
            setEditingItem(null);
            setSuccess(message);
            setRefreshKey((prev) => prev + 1);
          }}
        />
      )}
    </section>
  );
}

export default ManageMenu;
