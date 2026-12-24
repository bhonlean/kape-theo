import "./Textarea.css";

export default function Textarea({ label, id, error, ...props }) {
    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            <textarea
                id={id}
                className={error ? "input-error" : ""}
                rows={4}
                {...props}
            />
            {error && <small className="field-error">{error}</small>}
        </div>
    );
}