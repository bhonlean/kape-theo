import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiPost } from "../../api";
import Button from "../../components/ui/Button";
import ErrorState from "../../components/ui/ErrorState";
import LoadingMessage from "../../components/ui/LoadingMessage";
import { useCart } from "../../context/cart";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { formatPrice } from "../../utils/format";
import "./Shop.css";

const ISSUES = {
    unavailable: () => "This item is no longer available.",
    sold_out: () => "Sold out.",
    insufficient_stock: (line) => `Only ${line.stock_left} left.`,
};

export default function Cart() {
    useDocumentTitle("Cart");
    const { items, setQuantity, remove } = useCart();
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState({});

    const body = JSON.stringify({
        items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
    });
    const key = `${body}|${attempt}`;

    useEffect(() => {
        const payload = JSON.parse(body);
        if (payload.items.length === 0) return;
        let cancelled = false;
        apiPost("/api/shop/cart/quote/", payload).then(
            // keep the last quote on screen while a new one loads
            (data) => !cancelled && setResult({ key, data }),
            () => !cancelled && setResult({ key, failed: true })
        );
        return () => {
            cancelled = true;
        };
    }, [body, key]);

    if (items.length === 0) {
        return (
            <>
                <h1>Your cart</h1>
                <p>Your cart is empty.</p>
                <Link to="/shop">Browse the shop</Link>
            </>
        );
    }

    const updating = result.key !== key;
    const quote = result.data;

    return (
        <>
            <h1>Your cart</h1>
            {!updating && result.failed && (
                <ErrorState
                    message="We couldn't check your cart. Please try again."
                    onRetry={() => setAttempt((n) => n + 1)}
                />
            )}
            {!quote && updating && <LoadingMessage text="Checking your cart…" />}

            {quote && (
                <>
                    <ul className="cart-list">
                        {items.map(({ variantId, quantity }) => {
                            const line = quote.lines.find((l) => l.variant_id === variantId);
                            if (!line) return null;
                            const name = line.product_name
                                ? `${line.product_name} ${line.variant_name}`
                                : "Unavailable item";
                            const canEdit =
                                line.issue !== "unavailable" && line.issue !== "sold_out";

                            return (
                                <li key={variantId} className="cart-line">
                                    <div>
                                        <strong>{name}</strong>
                                        {line.unit_price && <p>{formatPrice(line.unit_price)} each</p>}
                                        {line.issue && (
                                            <p className="cart-issue">{ISSUES[line.issue](line)}</p>
                                        )}
                                        {line.issue === "insufficient_stock" && (
                                            <Button onClick={() => setQuantity(variantId, line.stock_left)}>
                                                Change to {line.stock_left}
                                            </Button>
                                        )}
                                    </div>
                                    <div className="cart-controls">
                                        {canEdit && (
                                            <>
                                                <Button
                                                    aria-label={`Remove one ${name}`}
                                                    disabled={quantity <= 1}
                                                    onClick={() => setQuantity(variantId, quantity - 1)}
                                                >
                                                    −
                                                </Button>
                                                <span>{quantity}</span>
                                                <Button
                                                    aria-label={`Add one ${name}`}
                                                    disabled={quantity >= 99}
                                                    onClick={() => setQuantity(variantId, quantity + 1)}
                                                >
                                                    +
                                                </Button>
                                            </>
                                        )}
                                        <button className="cart-remove" onClick={() => remove(variantId)}>
                                            Remove
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                    <p className="product-price" aria-live="polite">
                        {updating ? "Updating…" : `Total: ${formatPrice(quote.total)}`}
                    </p>
                </>
            )}
        </>
    );
}