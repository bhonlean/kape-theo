import "./Input.css";

export default function Input({ label, id, error, ...props }) {
    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            <input id={id} className={error ? "input-error" : ""} {...props} />
            {error && <small className="field-error">{error}</small>}
        </div>
    );
}