import { useEffect, useRef } from "react";
import "./Lightbox.css";

export default function Lightbox({ images, index, onClose, onChange }) {
    const dialogRef = useRef(null);
    const isOpen = index !== null;
    const image = isOpen ? images[index] : null;

    function showPrevious() {
        onChange((index - 1 + images.length) % images.length);
    }

    function showNext() {
        onChange((index + 1) % images.length);
    }

    // Open or close the dialog when "index" changes
    useEffect(() => {
        const dialog = dialogRef.current;
        if (isOpen && !dialog.open) dialog.showModal();
        if (!isOpen && dialog.open) dialog.close();
    }, [isOpen]);

    // Left and right arrow keys
    useEffect(() => {
        if (!isOpen) return;

        function handleKey(event) {
            if (event.key === "ArrowLeft") {
                onChange((index - 1 + images.length) % images.length);
            }
            if (event.key === "ArrowRight") {
                onChange((index + 1) % images.length);
            }
        }

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [isOpen, index, images.length, onChange]);

    return (
        <dialog
            ref={dialogRef}
            className="lightbox"
            onClose={onClose}
            onClick={(event) => {
                // A click on the dark backdrop closes it
                if (event.target === dialogRef.current) onClose();
            }}
        >
            {image && (
                <div className="lightbox__content">
                    <img src={image.src} alt={image.alt} className="lightbox__image" />
                    <p className="lightbox__caption">{image.alt}</p>
                    <div className="lightbox__controls">
                        <button type="button" onClick={showPrevious}>Previous</button>
                        <button type="button" onClick={showNext}>Next</button>
                        <button type="button" onClick={onClose}>Close</button>
                    </div>
                </div>
            )}
        </dialog>
    );
}