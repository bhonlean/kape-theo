import { MENU_CATEGORIES } from "../../data/menu";
import "./Menu.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";

export default function Menu() {
    useDocumentTitle("Menu");
    return (
        <div className="menu-page">
            <h1>Our Menu</h1>
            <p className="menu-page__intro">
                A taste of what we can serve at your event.
            </p>

            {MENU_CATEGORIES.map((category) => (
                <section key={category.id} className="menu-category">
                    <h2>{category.name}</h2>
                    <ul className="menu-list">
                        {category.items.map((item) => (
                            <li key={item.id} className="menu-item">
                                <div>
                                    <h3>{item.name}</h3>
                                    <p>{item.description}</p>
                                </div>
                                <span className="menu-item__price">₱{item.price}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}