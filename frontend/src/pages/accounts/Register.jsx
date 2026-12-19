import { useState } from "react";
import { Link } from "react-router-dom";
import { apiPost } from "../../api";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";

export default function Register() {
    const [form, setForm] = useState({
        first_name: "",
        email: "",
        phone: "",
        password: "",
        confirm: "",
    });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    function update(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    // DRF sends errors as lists, so join them into one string
    function msg(field) {
        const value = errors[field];
        return Array.isArray(value) ? value.join(" ") : value;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (form.password !== form.confirm) {
            setErrors({ confirm: "Passwords do not match." });
            return;
        }
        setErrors({});
        setSubmitting(true);
        try {
            await apiPost("/api/accounts/register/", {
                first_name: form.first_name,
                email: form.email,
                phone: form.phone,
                password: form.password,
            });
            setDone(true);
        } catch (err) {
            if (err.data && Object.keys(err.data).length > 0) {
                setErrors(err.data);
            } else {
                setErrors({ form: "Something went wrong. Please try again." });
            }
        } finally {
            setSubmitting(false);
        }
    }

    if (done) {
        return (
            <div style={{ maxWidth: 440 }}>
                <Alert tone="success">Your account is ready.</Alert>
                <p>
                    Logging in comes next. <Link to="/login">Go to log in</Link>
                </p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 440 }}>
            <h1>Create your account</h1>
            <Card>
                <form onSubmit={handleSubmit} noValidate>
                    {msg("form") && <Alert tone="error">{msg("form")}</Alert>}
                    <Input
                        id="first_name"
                        name="first_name"
                        label="First name"
                        autoComplete="given-name"
                        value={form.first_name}
                        onChange={update}
                        error={msg("first_name")}
                    />
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        label="Email"
                        autoComplete="email"
                        value={form.email}
                        onChange={update}
                        error={msg("email")}
                    />
                    <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        label="Phone (optional)"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={update}
                        error={msg("phone")}
                    />
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        label="Password"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={update}
                        error={msg("password")}
                    />
                    <Input
                        id="confirm"
                        name="confirm"
                        type="password"
                        label="Confirm password"
                        autoComplete="new-password"
                        value={form.confirm}
                        onChange={update}
                        error={msg("confirm")}
                    />
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Creating..." : "Create account"}
                    </Button>
                </form>
            </Card>
        </div>
    );
}