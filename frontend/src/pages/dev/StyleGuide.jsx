const colors = [
    "primary",
    "primary-light",
    "background",
    "accent",
    "wood",
    "text",
    "success",
    "error",
];

export default function StyleGuide() {
    return (
        <div style={{ padding: "var(--space-5)" }}>
            <h1>Style guide</h1>

            <h2>Colors</h2>
            <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
                {colors.map((name) => (
                    <div key={name}>
                        <div
                            style={{
                                width: 80,
                                height: 80,
                                background: `var(--color-${name})`,
                                border: "1px solid var(--color-text)",
                            }}
                        />
                        <small>{name}</small>
                    </div>
                ))}
            </div>

            <h2>Type</h2>
            <h1>Heading one (Urbanist)</h1>
            <h2>Heading two</h2>
            <p>Body text in Open Sans. The quick brown fox jumps over the lazy dog.</p>

            <h2>Radius</h2>
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
                <div
                    style={{
                        width: 120,
                        height: 48,
                        background: "var(--color-primary)",
                        borderRadius: "var(--radius-sharp)",
                    }}
                />
                <div
                    style={{
                        width: 120,
                        height: 48,
                        background: "var(--color-accent)",
                        borderRadius: "var(--radius-pill)",
                    }}
                />
            </div>
        </div>
    );
}