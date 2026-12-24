// One place for the badge color and the plain-language message of each status.
// "tone" must match a badge-... class in Badge.css.
export const BOOKING_STATUS = {
    pending: {
        tone: "warning",
        message: "We've received your request and will get back to you soon.",
    },
    confirmed: {
        tone: "success",
        message: "Good news! Your date is confirmed.",
    },
    declined: {
        tone: "error",
        message:
            "Sorry, we can't take this request. Message us if you'd like to try another date.",
    },
    cancelled: {
        tone: "neutral",
        message: "This request was cancelled. Message us if you'd like to book again.",
    },
};