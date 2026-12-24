import Input from "../../../components/ui/Input";

export default function StepDetails({ form, update, msg }) {
    return (
        <section>
            <h2>Your details</h2>
            <Input
                id="customer_name"
                name="customer_name"
                label="Your name"
                autoComplete="name"
                value={form.customer_name}
                onChange={update}
                error={msg("customer_name")}
            />
            <Input
                id="customer_email"
                name="customer_email"
                type="email"
                label="Email"
                autoComplete="email"
                value={form.customer_email}
                onChange={update}
                error={msg("customer_email")}
            />
            <Input
                id="customer_phone"
                name="customer_phone"
                type="tel"
                label="Phone number"
                autoComplete="tel"
                value={form.customer_phone}
                onChange={update}
                error={msg("customer_phone")}
            />
        </section>
    );
}