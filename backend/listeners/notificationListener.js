const events = require("../events/parcelEvents");

events.on("parcel-booked", async (data) => {
    try {
        console.log("[NOTIFY] start", new Date(), data);

        await new Promise(resolve => setTimeout(resolve, 2000));

        console.log("[NOTIFY] done", new Date(), data.trackingId);
    } catch (err) {
        console.log("Notification failed:", err.message);
    }
});