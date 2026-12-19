import { useState } from "react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import Modal from "../../components/ui/Modal";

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
    const [modalOpen, setModalOpen] = useState(false);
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
            <h2>Components</h2>

            <h3>Buttons</h3>
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
                <Button>Primary</Button>
                <Button variant="accent">Accent</Button>
                <Button variant="outline">Outline</Button>
                <Button disabled>Disabled</Button>
            </div>

            <h3>Inputs</h3>
            <Input id="demo-name" label="Name" placeholder="Your name" />
            <Input
                id="demo-email"
                label="Email"
                defaultValue="oops"
                error="Please enter a valid email."
            />

            <h3>Card and badges</h3>
            <Card>
                <p>
                    <Badge tone="warning">Pending</Badge>{" "}
                    <Badge tone="success">Confirmed</Badge>{" "}
                    <Badge tone="error">Declined</Badge>{" "}
                    <Badge>Cancelled</Badge>
                </p>
                <p>Cards hold products, packages and booking summaries.</p>
            </Card>

            <h3>Alerts</h3>
            <Alert>Info: your request was received.</Alert>
            <Alert tone="success">Success: saved.</Alert>
            <Alert tone="error">Error: something went wrong.</Alert>

            <h3>Modal</h3>
            <Button onClick={() => setModalOpen(true)}>Open modal</Button>
            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Demo modal"
            >
                <p>Press Escape or click outside to close.</p>
                <Button onClick={() => setModalOpen(false)}>Close</Button>
            </Modal>
        </div>
    );
}