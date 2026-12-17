import { Link, Outlet } from "react-router-dom";

export default function WalletLayout() {
    return (
        <div>
            <header>
                <strong>Kape Theo (Wallet)</strong>
                <nav>
                    <Link to="/">Home</Link> | <Link to="/shop">Shop</Link> |{" "}
                    <Link to="/wallet">Wallet</Link>
                </nav>
            </header>
            <p>Demo wallet, no real money.</p>
            <main>
                <Outlet />
            </main>
        </div>
    );
}