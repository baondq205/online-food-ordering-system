import "./App.css";
import { useEffect } from "react";
import Home from "./screens/Home/Home";
import Login from "./screens/User/Login";
import Unauthorized from "./screens/User/Unauthorized";
import Register from "./screens/User/Register";
import Profile from "./screens/User/Profile";
import { Route, Routes, useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import AdminLayout from "./screens/admin/AdminLayout";
import DashBoard from "./screens/admin/DashBoard";
import AdminOrderManagement from "./screens/admin/OrderManagement";
import RestaurantManagement from "./screens/admin/RestaurantManagement";
import UserManagement from "./screens/admin/UserManagement";
import ShipperManagement from "./screens/admin/ShipperManagement";
import ResourceManagement from "./screens/admin/ResourceManagement";
import PermissionManagement from "./screens/admin/PermissionManagement";
import VoucherManagement from "./screens/admin/VoucherManagement";
import RegisterRestaurant from "./screens/merchant/RegisterRestaurant";
import RegisterShipper from "./screens/shipper/RegisterShipper";
import MerchantLayout from "./screens/merchant/MerchantLayout";
import MerchantDashBoard from "./screens/merchant/MerchantDashBoard";
import MenuManagement from "./screens/merchant/MenuManagement";
import MerchantOrderManagement from "./screens/merchant/OrderManagement";
import Cart from "./screens/customer/Cart";
import RestaurantDishes from "./screens/dish/RestaurantDishes";
import OrderHistory from "./screens/customer/OrderHistory";
import FavoriteDishes from "./screens/customer/FavoriteDishes";
import ShipperDashboard from "./screens/shipper/ShipperDashboard";
import DishDetail from "./screens/dish/DishDetail";
import RestaurantInfo from "./screens/merchant/RestaurantInfo";
import PaymentResult from "./screens/customer/PaymentResult";
import ExplorePage from "./screens/customer/ExplorePage";
import WalletPage from "./screens/customer/WalletPage";
import OrderTracking from "./screens/customer/OrderTracking";
import CustomerOrderNotifications from "./components/customer/CustomerOrderNotifications";

import MobileBottomNav from "./components/MobileBottomNav";
import ProtectedRoute from "./configs/ProtectedRoute";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <MobileBottomNav />
      <CustomerOrderNotifications />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected routes */}
        <Route path="/profile" element={<Profile />} />

        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashBoard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="restaurants" element={<RestaurantManagement />} />
            <Route path="shippers" element={<ShipperManagement />} />
            <Route path="orders" element={<AdminOrderManagement />} />
            <Route path="permissions" element={<PermissionManagement />} />
            <Route path="promotions" element={<VoucherManagement />} />
            <Route path="vouchers" element={<VoucherManagement />} />
            <Route path=":resource" element={<ResourceManagement />} />
          </Route>
        </Route>

        <Route path="/register-restaurant" element={<RegisterRestaurant />} />
        <Route path="/register-shipper" element={<RegisterShipper />} />

        <Route element={<ProtectedRoute allowedRoles={["MERCHANT"]} />}>
          <Route path="/merchant" element={<MerchantLayout />}>
            <Route index element={<MerchantDashBoard />} />
            <Route path="foods" element={<MenuManagement />} />
            <Route path="menu" element={<MenuManagement />} />
            <Route path="orders" element={<MerchantOrderManagement />} />
            <Route path="promotions" element={<VoucherManagement />} />
            <Route path="vouchers" element={<VoucherManagement />} />
            <Route path="restaurant-info" element={<RestaurantInfo />} />
            <Route path="wallet" element={<WalletPage embedded />} />
          </Route>
        </Route>

        <Route path="/cart" element={<Cart />} />
        <Route path="/payment-result" element={<PaymentResult />} />
        <Route path="/restaurants/:id" element={<RestaurantDishes />} />
        <Route
          path="/restaurants"
          element={<ExplorePage defaultTab="restaurants" />}
        />
        <Route path="/dishes" element={<ExplorePage defaultTab="dishes" />} />
        <Route path="/all-dish" element={<ExplorePage defaultTab="dishes" />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/orders-history" element={<OrderHistory />} />
        <Route path="/orders/:id/track" element={<OrderTracking />} />
        <Route path="/orders/track" element={<OrderTracking />} />
        <Route path="/favorites" element={<FavoriteDishes />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/shipper" element={<ShipperDashboard />} />
        <Route
          path="/restaurants/:restaurantId/dishes/:id"
          element={<DishDetail />}
        />
      </Routes>
    </>
  );
}

export default App;
