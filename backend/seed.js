require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("./models/Hub");

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);

    if (await Hub.countDocuments() === 0) {
        await Hub.insertMany([
            {
                name: "Anand Hub",
                city: "Anand",
                pincode: "388001",
                isOperational: true
            },
            {
                name: "Vadodara Hub",
                city: "Vadodara",
                pincode: "390001",
                isOperational: true
            },
            {
                name: "Surat Hub",
                city: "Surat",
                pincode: "395001",
                isOperational: false
            }
        ]);
    }

    console.log("Hubs ready");
    await mongoose.disconnect();
}

seed().catch(console.log);