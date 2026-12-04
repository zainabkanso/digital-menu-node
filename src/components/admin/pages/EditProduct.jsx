
import { useEffect, useState } from "react";

// Backend API
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function EditProduct({ item, onClose, onSaved }) {

  // ========== PRODUCT FORM STATE ==========
  const [formData, setFormData] = useState({
    name: item.name,
    description: item.description || "",
    categorySlug: item.categorySlug,
    price: String(item.price),
  });

  // ========== IMAGE STATE ==========
  const [selectedFile, setSelectedFile] = useState(null);
  const [newPreview, setNewPreview] = useState("");

  // ========== REQUEST STATE ==========
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ========== HANDLE INPUT CHANGES ==========
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========== HANDLE IMAGE SELECTION ==========
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !allowedTypes.includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG or WEBP image under 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);

    // Preview newly selected image
    setNewPreview(URL.createObjectURL(file));
  };

  // ========== CLEAN UP IMAGE PREVIEW ==========
  useEffect(() => {
    return () => {
      if (newPreview) {
        URL.revokeObjectURL(newPreview);
      }
    };
  }, [newPreview]);

  // ========== HANDLE UPDATE PRODUCT ==========
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // Prepare updated product information
      const payload = new FormData();

      payload.append("name", formData.name.trim());
      payload.append("description", formData.description.trim());
      payload.append("categorySlug", formData.categorySlug);
      payload.append("price", formData.price);

      // Send a new image only if the user selected one
      if (selectedFile) {
        payload.append("image", selectedFile);
      }

      // Update existing product using its MongoDB ID
      const response = await fetch(
        `${API_URL}/items/${item._id}`,
        {
          method: "PUT",
          body: payload,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update product."
        );
      }

      // Notify ManageMenu that the update succeeded
      onSaved(data.message);

    } catch (err) {
      setError(err.message || "Something went wrong.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        zIndex: 1055,
        padding: "16px",
      }}
    >
      {/* ========== EDIT PRODUCT DIALOG ========== */}
      <div
        className="bg-dark text-white rounded-3 p-4 w-100 overflow-auto"
        style={{
          maxWidth: "580px",
          maxHeight: "90vh",
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-title"
      >
        <h3 id="edit-product-title" className="mb-4">
          Edit Product
        </h3>

        {/* ========== EDIT PRODUCT FORM ========== */}
        <form onSubmit={handleSubmit}>

          {/* Product Name */}
          <div className="mb-3">
            <label htmlFor="editName" className="form-label">
              Product Name
            </label>

            <input
              id="editName"
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          {/* Category */}
          <div className="mb-3">
            <label htmlFor="editCategory" className="form-label">
              Category
            </label>

            <select
              id="editCategory"
              name="categorySlug"
              className="form-select"
              value={formData.categorySlug}
              onChange={handleInputChange}
              required
            >
              <option value="food">Food</option>
              <option value="drinks">Drinks</option>
              <option value="desserts">Desserts</option>
            </select>
          </div>

          {/* Description */}
          <div className="mb-3">
            <label htmlFor="editDescription" className="form-label">
              Description
            </label>

            <textarea
              id="editDescription"
              name="description"
              className="form-control"
              rows="3"
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>

          {/* Price */}
          <div className="mb-3">
            <label htmlFor="editPrice" className="form-label">
              Price ($)
            </label>

            <input
              id="editPrice"
              type="number"
              name="price"
              min="0"
              step="0.01"
              className="form-control"
              value={formData.price}
              onChange={handleInputChange}
              required
            />
          </div>

          {/* Product Image */}
          <div className="mb-3">
            <label htmlFor="editImage" className="form-label">
              Product Image
            </label>

            <input
              id="editImage"
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <small className="text-white-50">
              Leave empty to keep the current image.
            </small>
          </div>

          {/* ========== IMAGE PREVIEW ========== */}
          {(newPreview || item.image) && (
            <div className="mb-3">
              <img
                src={newPreview || item.image}
                alt="Product preview"
                style={{
                  width: "110px",
                  height: "110px",
                  objectFit: "cover",
                  borderRadius: "10px",
                }}
              />
            </div>
          )}

          {/* ========== ERROR MESSAGE ========== */}
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {/* ========== FORM ACTIONS ========== */}
          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-outline-light"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-warning"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EditProduct;
