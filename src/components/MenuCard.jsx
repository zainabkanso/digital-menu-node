
import "./MenuCard.css";

function MenuCard({ item }) {

  // ========== PRODUCT AVAILABILITY ==========
  const isAvailable = item.available !== false;

  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <div className="crave-menu-card">

        {/* Food Image */}
        <div className="menu-card-image position-relative">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
            />
          ) : (
            <div className="d-flex align-items-center justify-content-center h-100">
              <i className="bi bi-image fs-1"></i>
            </div>
          )}

          {/* Unavailable Badge */}
          {!isAvailable && (
            <span className="badge bg-secondary position-absolute top-0 end-0 m-2">
              Unavailable
            </span>
          )} // conditional rendering
        </div>

        {/* Food Details */}
        <div className="menu-card-body">

          <h3>{item.name}</h3>

          <p>{item.description}</p>

          {/* Price */}
          <div className="menu-card-footer">
            <span className="menu-card-price">
              ${Number(item.price).toFixed(2)}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}

export default MenuCard;
