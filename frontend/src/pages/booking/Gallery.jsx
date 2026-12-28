import { useState } from "react";
import Lightbox from "../../components/ui/Lightbox";
import { GALLERY_IMAGES } from "../../data/gallery";
import "./Gallery.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";

export default function Gallery() {
    useDocumentTitle("Gallery");
    const [activeIndex, setActiveIndex] = useState(null);

    return (
        <div className="gallery-page">
            <h1>Gallery</h1>
            <p className="gallery-page__intro">A look at our coffee cart at work.</p>

            <ul className="gallery-grid">
                {GALLERY_IMAGES.map((image, index) => (
                    <li key={image.id}>
                        <button
                            type="button"
                            className="gallery-grid__item"
                            aria-label={`Open photo: ${image.alt}`}
                            onClick={() => setActiveIndex(index)}
                        >
                            <img src={image.src} alt="" loading="lazy" />
                        </button>
                    </li>
                ))}
            </ul>

            <Lightbox
                images={GALLERY_IMAGES}
                index={activeIndex}
                onClose={() => setActiveIndex(null)}
                onChange={setActiveIndex}
            />
        </div>
    );
}