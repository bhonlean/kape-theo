import { NavLink } from "react-router-dom";
import { useCart } from "../../context/cart";

export default function CartLink({ onClick }) {
    const { count } = useCart();
    return (
        <NavLink to="/shop/cart" onClick={onClick}>
            Cart ({count})
        </NavLink>
    );
}