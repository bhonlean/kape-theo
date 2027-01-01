const peso = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
});

export function formatPeso(amount) {
    return peso.format(Number(amount));
}

// Date to "2027-01-30", using the local date (toISOString would shift it to UTC)
export function toDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// "2027-01-30" to "January 30, 2027"
export function formatLongDate(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Intl.DateTimeFormat("en-PH", { dateStyle: "long" }).format(
        new Date(year, month - 1, day)
    );
}

// "14:00" or "14:00:00" to "2:00 pm"
export function formatTime(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return new Intl.DateTimeFormat("en-PH", { timeStyle: "short" }).format(
        new Date(2000, 0, 1, hours, minutes)
    );
}

const pesoExact = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
});

// Shop prices keep their centavos
export function formatPrice(amount) {
    return pesoExact.format(Number(amount));
}