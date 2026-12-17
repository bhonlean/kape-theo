import { Link, Outlet } from "react-router-dom";

export default function BookingLayout() {
    return (
        <div>
            <header>
                <strong>Kape Theo (Booking)</strong>
                <nav>
                    <Link to="/">Home</Link> | <Link to="/shop">Shop</Link> |{" "}
                    <Link to="/wallet">Wallet</Link>
                </nav>
            </header>
            <main>
                <Outlet />
            </main>
        </div>
    );
}