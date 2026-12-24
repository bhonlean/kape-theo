export default function StepIndicator({ steps, current }) {
    return (
        <ol className="step-indicator" aria-label="Booking steps">
            {steps.map((label, index) => {
                const number = index + 1;
                let state = "todo";
                if (number === current) state = "current";
                if (number < current) state = "done";

                return (
                    <li
                        key={label}
                        className={`step-indicator__item step-indicator__item--${state}`}
                        aria-current={number === current ? "step" : undefined}
                    >
                        <span className="step-indicator__number">{number}</span>
                        <span className="step-indicator__label">{label}</span>
                    </li>
                );
            })}
        </ol>
    );
}