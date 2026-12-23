const peso = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
});

export function formatPeso(amount) {
    return peso.format(Number(amount));
}