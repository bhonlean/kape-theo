import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function update(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await login(form.email, form.password);
            navigate(location.state?.from || "/", { replace: true });
        } catch (err) {
            const detail = err.data?.detail;
            setError(detail || "Please enter your email and password.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div style={{ maxWidth: 440 }}>
            <h1>Log in</h1>
            <Card>
                <form onSubmit={handleSubmit} noValidate>
                    {error && <Alert tone="error">{error}</Alert>}
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        label="Email"
                        autoComplete="email"
                        value={form.email}
                        onChange={update}
                    />
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        label="Password"
                        autoComplete="current-password"
                        value={form.password}
                        onChange={update}
                    />
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Logging in..." : "Log in"}
                    </Button>
                </form>
            </Card>
            <p>
                <Link to="/forgot-password">Forgot your password?</Link>
            </p>
            <p>
                No account yet? <Link to="/register">Create one</Link>
            </p>
        </div>
    );
}