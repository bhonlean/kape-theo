import { Link, useSearchParams } from "react-router-dom";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import ErrorState from "../../components/ui/ErrorState";
import LoadingMessage from "../../components/ui/LoadingMessage";
import useApiData from "../../hooks/useApiData";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { formatPrice } from "../../utils/format";
import "./Shop.css";

export default function ShopHome() {
    useDocumentTitle("Shop");
    const [params] = useSearchParams();
    const category = params.get("category");

    const categories = useApiData("/api/shop/categories/");
    const products = useApiData(
        category
            ? `/api/shop/products/?category=${encodeURIComponent(category)}`
            : "/api/shop/products/"
    );

    function retry() {
        categories.retry();
        products.retry();
    }

    const filters = [{ name: "All", slug: null }, ...(categories.data ?? [])];

    return (
        <div>
            <h1>Shop</h1>

            <nav className="shop-filters" aria-label="Categories">
                {filters.map((item) => (
                    <Link
                        key={item.slug ?? "all"}
                        to={item.slug ? `/shop?category=${item.slug}` : "/shop"}
                        className="shop-filter"
                        aria-current={item.slug === category ? "page" : undefined}
                    >
                        {item.name}
                    </Link>
                ))}
            </nav>

            {products.loading && <LoadingMessage text="Loading products…" />}
            {products.error && (
                <ErrorState
                    message="We couldn't load the shop. The server may be waking up, so please try again."
                    onRetry={retry}
                />
            )}
            {products.data?.length === 0 && <p>No products here yet.</p>}

            <ul className="product-grid">
                {products.data?.map((product) => (
                    <li key={product.slug}>
                        <Link to={`/shop/products/${product.slug}`} className="product-link">
                            <Card>
                                {product.image ? (
                                    <img src={product.image} alt="" className="product-image" />
                                ) : (
                                    <div className="product-image" />
                                )}
                                <h2>{product.name}</h2>
                                <p>From {formatPrice(product.from_price)}</p>
                                {!product.in_stock && <Badge>Sold out</Badge>}
                            </Card>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}