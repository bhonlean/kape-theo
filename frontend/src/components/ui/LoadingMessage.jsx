import { useEffect, useState } from "react";
import "./LoadingMessage.css";

export default function LoadingMessage({ text = "Loading…", slowAfterMs = 4000 }) {
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), slowAfterMs);
        return () => clearTimeout(timer);
    }, [slowAfterMs]);

    return (
        <div className="loading-message" role="status">
            <span className="loading-message__spinner" aria-hidden="true" />
            <p>{text}</p>
            {slow && (
                <p className="loading-message__slow">
                    This is taking longer than usual. The server may be waking up, which
                    can take up to a minute.
                </p>
            )}
        </div>
    );
}