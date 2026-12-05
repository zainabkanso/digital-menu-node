
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";

import Dashboard from "./pages/Dashboard";
import ManageMenu from "./pages/ManageMenu";
import AddProduct from "./pages/AddProduct";

import "./Admin.css";

function AdminLayout() {

  // Read the page from the URL
  const params = new URLSearchParams(window.location.search);

  const requestedPage = params.get("page");

  // Available admin pages
  const pages = [
    "dashboard",
    "menu",
    "add-product"
  ];

  // Check if requested page is valid
  const page = pages.includes(requestedPage)
    ? requestedPage
    : "dashboard";

  // Page titles
  const pageInfo = {
    dashboard: {
      title: "Dashboard Overview",
      description: "Welcome back! Here's your restaurant overview."
    },

    menu: {
      title: "Menu Management",
      description: "Manage your restaurant products."
    },

    "add-product": {
      title: "Add New Product",
      description: "Create a new restaurant menu item."
    }
  };

  return (
    <div className="admin-layout">

      {/* Left Sidebar */}
      <AdminSidebar activePage={page} />

      {/* Main Content */}
      <main className="admin-main">

        <AdminHeader
          title={pageInfo[page].title}
          description={pageInfo[page].description}
        />
{/* conditional rendering */}
        {page === "dashboard" && <Dashboard />} 

        {page === "menu" && <ManageMenu />}

        {page === "add-product" && <AddProduct />}

      </main>

    </div>
  );
}

export default AdminLayout;
