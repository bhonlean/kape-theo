import { useState } from "react";
import { apiPatch, apiPost, setToken } from "../../api";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import { Link } from "react-router-dom";

function msg(value) {
    return Array.isArray(value) ? value.join(" ") : value;
}

function ProfileForm() {
    const { user, setUser } = useAuth();
    const [form, setForm] = useState({
        first_name: user.first_name,
        phone: user.phone,
    });
    const [errors, setErrors] = useState({});
    const [saved, setSaved] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    function update(e) {
        setSaved(false);
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErrors({});
        setSaved(false);
        setSubmitting(true);
        try {
            const updated = await apiPatch("/api/accounts/me/", form);
            setUser(updated);
            setSaved(true);
        } catch (err) {
            setErrors(err.data || { form: "Something went wrong." });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Card>
            <h2>Your details</h2>
            <form onSubmit={handleSubmit} noValidate>
                {saved && <Alert tone="success">Your details were saved.</Alert>}
                {errors.form && <Alert tone="error">{errors.form}</Alert>}
                <Input
                    id="email"
                    label="Email"
                    value={user.email}
                    disabled
                />
                <Input
                    id="first_name"
                    name="first_name"
                    label="First name"
                    autoComplete="given-name"
                    value={form.first_name}
                    onChange={update}
                    error={msg(errors.first_name)}
                />
                <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    label="Phone (optional)"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={update}
                    error={msg(errors.phone)}
                />
                <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Save changes"}
                </Button>
            </form>
        </Card>
    );
}

function PasswordForm() {
    const [form, setForm] = useState({ current: "", next: "", confirm: "" });
    const [errors, setErrors] = useState({});
    const [saved, setSaved] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    function update(e) {
        setSaved(false);
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaved(false);
        if (form.next !== form.confirm) {
            setErrors({ confirm: "Passwords do not match." });
            return;
        }
        setErrors({});
        setSubmitting(true);
        try {
            const data = await apiPost("/api/accounts/change-password/", {
                current_password: form.current,
                new_password: form.next,
            });
            setToken(data.token); // keep this browser logged in
            setForm({ current: "", next: "", confirm: "" });
            setSaved(true);
        } catch (err) {
            setErrors(err.data || { form: "Something went wrong." });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Card>
            <h2>Change password</h2>
            <form onSubmit={handleSubmit} noValidate>
                {saved && <Alert tone="success">Your password was changed.</Alert>}
                {errors.form && <Alert tone="error">{errors.form}</Alert>}
                <Input
                    id="current"
                    name="current"
                    type="password"
                    label="Current password"
                    autoComplete="current-password"
                    value={form.current}
                    onChange={update}
                    error={msg(errors.current_password)}
                />
                <Input
                    id="next"
                    name="next"
                    type="password"
                    label="New password"
                    autoComplete="new-password"
                    value={form.next}
                    onChange={update}
                    error={msg(errors.new_password)}
                />
                <Input
                    id="confirm"
                    name="confirm"
                    type="password"
                    label="Confirm new password"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={update}
                    error={errors.confirm}
                />
                <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Change password"}
                </Button>
            </form>
        </Card>
    );
}

export default function Account() {
    return (
        <div style={{ maxWidth: 520 }}>
            <h1>My account</h1>
            <div style={{ display: "grid", gap: "var(--space-5)" }}>
                <div style={{ display: "grid", gap: "var(--space-5)" }}>
                    <Card>
                        <h2>Booking requests</h2>
                        <p>
                            <Link to="/my-bookings">View my booking requests</Link>
                        </p>
                    </Card>
                    <ProfileForm />
                    <PasswordForm />
                </div>
                <ProfileForm />
                <PasswordForm />
            </div>
        </div>
    );
}