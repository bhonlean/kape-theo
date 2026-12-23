import { useId, useState } from "react";
import "./Accordion.css";

export default function Accordion({ items }) {
    const baseId = useId();
    const [openIndex, setOpenIndex] = useState(null);

    return (
        <div className="accordion">
            {items.map((item, index) => {
                const isOpen = openIndex === index;
                const buttonId = `${baseId}-button-${index}`;
                const panelId = `${baseId}-panel-${index}`;

                return (
                    <div key={item.question} className="accordion__item">
                        <h3 className="accordion__heading">
                            <button
                                type="button"
                                id={buttonId}
                                className="accordion__button"
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                onClick={() => setOpenIndex(isOpen ? null : index)}
                            >
                                <span>{item.question}</span>
                                <span className="accordion__icon" aria-hidden="true">
                                    {isOpen ? "−" : "+"}
                                </span>
                            </button>
                        </h3>
                        <div
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            className="accordion__panel"
                            hidden={!isOpen}
                        >
                            <p>{item.answer}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}