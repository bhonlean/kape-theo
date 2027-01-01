import { BrowserRouter, Routes, Route } from "react-router-dom";

import BookingLayout from "./layouts/BookingLayout";
import ShopLayout from "./layouts/ShopLayout";
import WalletLayout from "./layouts/WalletLayout";

import Home from "./pages/booking/Home";
import ShopHome from "./pages/shop/ShopHome";
import WalletHome from "./pages/wallet/WalletHome";
import StyleGuide from "./pages/dev/StyleGuide";
import NotFound from "./pages/booking/NotFound";
import Register from "./pages/accounts/Register";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/accounts/Login";
import Account from "./pages/accounts/Account";
import ForgotPassword from "./pages/accounts/ForgotPassword";
import ResetPassword from "./pages/accounts/ResetPassword";
import Menu from "./pages/booking/Menu";
import About from "./pages/booking/About";
import Services from "./pages/booking/Services";
import Gallery from "./pages/booking/Gallery";
import Book from "./pages/booking/Book";
import BookingSuccess from "./pages/booking/BookingSuccess";
import BookingStatus from "./pages/booking/BookingStatus";
import MyBookings from "./pages/booking/MyBookings";
import ProductDetail from "./pages/shop/ProductDetail";
import { CartProvider } from "./context/CartContext";
import Cart from "./pages/shop/Cart";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/" element={<BookingLayout />}>
              <Route index element={<Home />} />
              <Route path="register" element={<Register />} />
              <Route path="login" element={<Login />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password/:uid/:token" element={<ResetPassword />} />
              <Route element={<ProtectedRoute />}>
                <Route path="account" element={<Account />} />
                <Route path="my-bookings" element={<MyBookings />} />
              </Route>
              <Route path="menu" element={<Menu />} />
              <Route path="about" element={<About />} />
              <Route path="packages" element={<Services />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="book" element={<Book />} />
              <Route path="book/success" element={<BookingSuccess />} />
              <Route path="booking-status" element={<BookingStatus />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/shop" element={<ShopLayout />}>
              <Route index element={<ShopHome />} />
              <Route path="cart" element={<Cart />} />
              <Route path="products/:slug" element={<ProductDetail />} />
            </Route>
            <Route path="/wallet" element={<WalletLayout />}>
              <Route index element={<WalletHome />} />
            </Route>
            <Route path="/styleguide" element={<StyleGuide />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}