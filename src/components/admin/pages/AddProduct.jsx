
import { useEffect, useRef, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function AddProduct() {
  // ========== PRODUCT FORM STATE ==========
  const [formData, setFormData] = useState({
    name: "",
    categorySlug: "",
    description: "",
    price: "",
  });

  // ========== REQUEST STATE ==========
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========== IMAGE PREVIEW STATE ==========
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const imageInputRef = useRef(null);

  // ========== HANDLE INPUT CHANGES ==========
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // ========== HANDLE IMAGE SELECTION ==========
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      setImagePreview(null);
      setImageName("");
      return;
    }

    // Only allow JPG, PNG and WEBP images
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, PNG, or WEBP image.");

      e.target.value = "";
      setSelectedFile(null);
      setImagePreview(null);
      setImageName("");
      return;
    }

    // Maximum image size: 5 MB
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be 5 MB or less.");

      e.target.value = "";
      setSelectedFile(null);
      setImagePreview(null);
      setImageName("");
      return;
    }

    // Store selected image for uploading
    setSelectedFile(file);

    // Create temporary URL for image preview
    const imageURL = URL.createObjectURL(file);

    setImagePreview(imageURL);
    setImageName(file.name);

    setError("");
    setSuccess("");
  };

  // ========== CLEAN UP IMAGE URL ==========
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ========== HANDLE FORM SUBMISSION ==========
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.categorySlug ||
      formData.price === "" ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      setError("Please enter valid product information.");
      return;
    }

    setLoading(true);

    try {
      // ========== PREPARE FORM DATA ==========
      const payload = new FormData();

      payload.append("name", formData.name.trim());
      payload.append("description", formData.description.trim());
      payload.append("price", formData.price);
      payload.append("categorySlug", formData.categorySlug);

      // Add the selected image if one exists
      if (selectedFile) {
        payload.append("image", selectedFile);
      }

      // ========== SEND DATA TO BACKEND ========== impppp
      const response = await fetch(`${API_URL}/items`, { // htroh aand menuItemRoutes.js
        method: "POST", 
        body: payload,
      });  

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product.");
      }

      // ========== SUCCESS MESSAGE ==========
      setSuccess(data.message || "Product added successfully!");

      // Reset product information
      setFormData({
        name: "",
        categorySlug: "",
        description: "",
        price: "",
      });

      // Reset image selection
      setSelectedFile(null);
      setImagePreview(null);
      setImageName("");

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-add-product">
      {/* ========== PAGE HEADER ========== */}
      <div className="admin-section-heading">
        <div>
          <h2>Add New Product</h2>
          <p>Create a new item for your restaurant menu.</p>
        </div>
      </div>

      {/* ========== PRODUCT FORM ========== */}
      <form className="admin-product-form" onSubmit={handleSubmit}>
        <h3>Product Information</h3>

        <p className="admin-form-subtitle">
          Enter the details of your new product.
        </p>

        <div className="row g-4">
          {/* ========== PRODUCT NAME ========== */}
          <div className="col-md-6">
            <label className="admin-form-label" htmlFor="productName">
              Product Name
            </label>

            <input
              id="productName"
              name="name"
              type="text"
              className="form-control admin-form-input"
              placeholder="e.g. Classic Cheeseburger"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          {/* ========== CATEGORY ========== */}
          <div className="col-md-6">
            <label className="admin-form-label" htmlFor="productCategory">
              Category
            </label>

            <select
              id="productCategory"
              name="categorySlug"
              className="form-select admin-form-input"
              value={formData.categorySlug}
              onChange={handleInputChange}
              required
            >
              <option value="" disabled>
                Select Category
              </option>
              <option value="food">Food</option>
              <option value="drinks">Drinks</option>
              <option value="desserts">Desserts</option>
            </select>
          </div>

          {/* ========== DESCRIPTION ========== */}
          <div className="col-12">
            <label className="admin-form-label" htmlFor="productDescription">
              Description
            </label>

            <textarea
              id="productDescription"
              name="description"
              className="form-control admin-form-input"
              rows="4"
              placeholder="Describe your product..."
              value={formData.description}
              onChange={handleInputChange}
            ></textarea>
          </div>

          {/* ========== PRICE ========== */}
          <div className="col-md-6">
            <label className="admin-form-label" htmlFor="productPrice">
              Price ($)
            </label>

            <input
              id="productPrice"
              name="price"
              type="number"
              min="0"
              step="0.01"
              className="form-control admin-form-input"
              placeholder="0.00"
              value={formData.price}
              onChange={handleInputChange}
              required
            />
          </div>

          {/* ========== PRODUCT IMAGE INPUT ========== */}
          <div className="col-md-6">
            <label className="admin-form-label" htmlFor="productImage">
              Product Image
            </label>

            <input
              type="file"
              id="productImage"
              ref={imageInputRef}
              className="form-control admin-form-input admin-file-input"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <small className="admin-file-hint">
              Choose JPG, PNG, or WEBP images (maximum 5 MB).
            </small>
          </div>

          {/* ========== IMAGE PREVIEW ========== */}
          <div className="col-12">
            <div className="admin-image-upload">
              {imagePreview ? (
                <div className="admin-preview-container">
                  <img
                    src={imagePreview}
                    alt="Selected product preview"
                    className="admin-preview-image"
                  />

                  <p className="admin-preview-name">
                    <i className="bi bi-check-circle-fill"></i>
                    {imageName}
                  </p>
                </div>
              ) : (
                <>
                  <i className="bi bi-image"></i>

                  <h4>Product Image Preview</h4>

                  <p>Select an image from your computer to preview it here.</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ========== RESPONSE MESSAGES ========== */}
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success mt-3" role="status">
            {success}
          </div>
        )}

        {/* ========== FORM ACTIONS ========== */}
        <div className="admin-form-actions">
          <a href="?admin=1&page=menu" className="admin-cancel-btn">
            Cancel
          </a>

          {/* Save product and upload selected image */}
          <button
            type="submit"
            className="admin-save-btn"
            disabled={loading}
          >
            <i className="bi bi-check-lg"></i>
            {loading ? "Saving..." : "Save Product"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AddProduct;
