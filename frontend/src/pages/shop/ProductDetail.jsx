import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ErrorState from "../../components/ui/ErrorState";
import LoadingMessage from "../../components/ui/LoadingMessage";
import useApiData from "../../hooks/useApiData";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { formatPrice } from "../../utils/format";
import "./Shop.css";
import Button from "../../components/ui/Button";
import { useCart } from "../../context/cart";

export default function ProductDetail() {
    const { slug } = useParams();
    const { data: product, error, loading, retry } = useApiData(
        `/api/shop/products/${slug}/`
    );
    const [selectedId, setSelectedId] = useState(null);
    const { add } = useCart();
    const [addedId, setAddedId] = useState(null);
    useDocumentTitle(product?.name ?? "Shop");

    if (loading) return <LoadingMessage text="Loading product…" />;

    if (error?.status === 404) {
        return (
            <>
                <h1>Product not found</h1>
                <Link to="/shop">Back to the shop</Link>
            </>
        );
    }

    if (error) {
        return (
            <ErrorState message="We couldn't load this product." onRetry={retry} />
        );
    }

    // Default to the first option that can be bought
    const selected =
        product.variants.find((v) => v.id === selectedId) ??
        product.variants.find((v) => v.in_stock) ??
        product.variants[0];

    return (
        <>
            <Link to="/shop">Back to the shop</Link>
            <div className="product-detail">
                {product.image ? (
                    <img src={product.image} alt={product.name} className="product-image" />
                ) : (
                    <div className="product-image" />
                )}
                <div>
                    <h1>{product.name}</h1>
                    <p className="product-price">{formatPrice(selected.price)}</p>
                    {!product.in_stock && <p>Sold out</p>}
                    {product.description && <p>{product.description}</p>}

                    <fieldset className="variant-picker">
                        <legend>Options</legend>
                        {product.variants.map((variant) => (
                            <label key={variant.id}>
                                <input
                                    type="radio"
                                    name="variant"
                                    checked={variant.id === selected.id}
                                    disabled={!variant.in_stock}
                                    onChange={() => setSelectedId(variant.id)}
                                />
                                {variant.name}
                                {!variant.in_stock && " (sold out)"}
                            </label>
                        ))}
                    </fieldset>
                    <Button
                        disabled={!selected.in_stock}
                        onClick={() => {
                            add(selected.id);
                            setAddedId(selected.id);
                        }}
                    >
                        Add to cart
                    </Button>
                    {addedId === selected.id && (
                        <p role="status">
                            Added. <Link to="/shop/cart">View cart</Link>
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}