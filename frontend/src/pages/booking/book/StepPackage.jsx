import Textarea from "../../../components/ui/Textarea";
import { formatPeso } from "../../../utils/format";

export default function StepPackage({ form, update, msg, packages, selectedPackage }) {
    const isCustom = Boolean(selectedPackage?.is_custom);

    return (
        <section>
            <h2>Choose a package</h2>
            <fieldset className="choice-group">
                <legend className="book-sr-only">Package</legend>
                {packages.map((pkg) => {
                    const selected = String(form.package) === String(pkg.id);
                    return (
                        <label
                            key={pkg.id}
                            className={`choice${selected ? " choice--selected" : ""}`}
                        >
                            <input
                                type="radio"
                                name="package"
                                value={pkg.id}
                                checked={selected}
                                onChange={update}
                            />
                            <span className="choice__name">{pkg.name}</span>
                            {pkg.cups ? <span className="choice__meta">{pkg.cups} cups</span> : null}
                            {!pkg.is_custom && (
                                <span className="choice__price">{formatPeso(pkg.price)}</span>
                            )}
                        </label>
                    );
                })}
            </fieldset>
            {msg("package") && <small className="field-error">{msg("package")}</small>}

            <Textarea
                id="notes"
                name="notes"
                label={
                    isCustom
                        ? "Your budget and what you have in mind"
                        : "Anything else we should know? (optional)"
                }
                value={form.notes}
                onChange={update}
                error={msg("notes")}
            />
        </section>
    );
}