export const AREAS = [
    { key: "booking", label: "Booking", to: "/" },
    { key: "shop", label: "Shop", to: "/shop" },
    { key: "wallet", label: "Wallet", to: "/wallet" },
];

// Links inside each area. Add more as pages get built.
export const NAV = {
    booking: [
        { label: "Home", to: "/", end: true },
        { label: "Menu", to: "/menu" },
        { label: "Packages", to: "/packages" },
        { label: "Gallery", to: "/gallery" },
        { label: "About", to: "/about" },
        { label: "Check request", to: "/booking-status" },
    ],
    shop: [{ label: "Shop", to: "/shop", end: true }],
    wallet: [{ label: "Wallet", to: "/wallet", end: true }],
};