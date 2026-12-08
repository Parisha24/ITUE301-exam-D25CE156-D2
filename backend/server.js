require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const NodeCache = require("node-cache");

const Customer = require("./models/Customer");
const Hub = require("./models/Hub");
const Parcel = require("./models/Parcel");

const requestLogger = require("./middleware/requestLogger");
const authGuard = require("./middleware/authGuard");
const authorize = require("./middleware/authorize");
const validateParcel = require("./middleware/validateParcel");

const events = require("./events/parcelEvents");
require("./listeners/notificationListener");

const app = express();
const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });

app.use(requestLogger);
app.use(cors());
app.use(express.json());

function fail(res, status, message) {
    return res.status(status).json({
        success: false,
        message
    });
}

// 1. Customer Registration
router.post("/auth/register", async (req, res) => {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password)
        return fail(res, 400, "Required fields missing");

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
        name,
        email,
        password: hashedPassword,
        phone
    });

    res.status(201).json({
        message: "Registration successful",
        id: customer._id
    });
});

// 2. Login
router.post("/auth/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password)
        return fail(res, 400, "Required fields missing");

    const customer = await Customer.findOne({
        email: email.toLowerCase()
    }).select("+password");

    if (!customer || !(await bcrypt.compare(password, customer.password)))
        return fail(res, 401, "Invalid credentials");

    const token = jwt.sign(
        { id: customer._id, role: customer.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({
        token,
        role: customer.role,
        customer: {
            id: customer._id,
            name: customer.name,
            email: customer.email
        }
    });
});

// 3. Get Hubs with Caching
router.get("/hubs", async (req, res) => {
    const cached = cache.get("hubs:all");

    if (cached) {
        res.set("X-Cache", "HIT");
        return res.json(cached);
    }

    const hubs = await Hub.find().lean();

    cache.set("hubs:all", hubs);
    res.set("X-Cache", "MISS");
    res.json(hubs);
});

// 4. Update Hub
router.patch("/hubs/:id",
    authGuard, authorize("agent"),
    async (req, res) => {

        const hub = await Hub.findById(req.params.id);

        if (!hub)
            return fail(res, 404, "Hub not found");

        hub.isOperational = !hub.isOperational;
        await hub.save();

        cache.del("hubs:all");

        res.json(hub);
    }
);

// 5. Book Parcel
router.post("/parcels",
    authGuard, authorize("customer"), validateParcel,
    async (req, res) => {

        const {
            originHubId,
            destinationCity,
            weightKg,
            serviceType
        } = req.body;

        if (!mongoose.isValidObjectId(originHubId))
            return fail(res, 400, "Invalid hub ID");

        const hub = await Hub.findById(originHubId);

        if (!hub || !hub.isOperational)
            return fail(res, 400, "Hub unavailable");

        const customer = await Customer.findById(req.user.id);

        if (!customer)
            return fail(res, 404, "Customer not found");

        const charge = Math.round(
            (50 + 20 * weightKg) *
            (serviceType === "express" ? 1.5 : 1)
        );

        const parcel = await Parcel.create({
            trackingId: "SP" + Date.now() +
                Math.floor(Math.random() * 10000),
            customerId: req.user.id,
            originHubId,
            destinationCity,
            weightKg,
            serviceType,
            charge
        });

        events.emit("parcel-booked", {
            trackingId: parcel.trackingId,
            destinationCity,
            email: customer.email
        });

        res.status(201).json(parcel);
    }
);

// 6. Get My Parcels
router.get("/parcels/my",
    authGuard, authorize("customer"),
    async (req, res) => {

        const parcels = await Parcel.find({
            customerId: req.user.id
        })
        .sort({ createdAt: -1 })
        .populate("originHubId", "name city");

        res.json(parcels);
    }
);

// 7. Cancel Parcel
router.patch("/parcels/:id/cancel",
    authGuard, authorize("customer"),
    async (req, res) => {

        const parcel = await Parcel.findOne({
            trackingId: req.params.id
        });

        if (!parcel)
            return fail(res, 404, "Parcel not found");

        if (parcel.customerId.toString() !== req.user.id)
            return fail(res, 403, "Access denied");

        const updated = await Parcel.findOneAndUpdate(
            { _id: parcel._id, status: "booked" },
            { status: "cancelled" },
            { new: true }
        );

        if (!updated)
            return fail(res, 409, "Parcel cannot be cancelled");

        res.json(updated);
    }
);

// 8. Update Parcel Status
router.patch("/parcels/:id/status",
    authGuard, authorize("agent"),
    async (req, res) => {

        const flow = [
            "booked",
            "in-transit",
            "out-for-delivery",
            "delivered"
        ];

        const parcel = await Parcel.findOne({
            trackingId: req.params.id
        });

        if (!parcel)
            return fail(res, 404, "Parcel not found");

        const index = flow.indexOf(parcel.status);

        if (index === -1 ||
            index === flow.length - 1 ||
            req.body.status !== flow[index + 1])
            return fail(res, 409, "Invalid status transition");

        const updated = await Parcel.findOneAndUpdate(
            { _id: parcel._id, status: parcel.status },
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!updated)
            return fail(res, 409, "Status already changed");

        res.json(updated);
    }
);

app.use("/api/v1", router);

// Unknown Route
app.use((req, res) => {
    fail(res, 404, "Route not found");
});

// Global Error Handler
app.use((err, req, res, next) => {
    if (err.name === "ValidationError")
        return fail(res, 400, err.message);

    if (err.code === 11000)
        return fail(res, 409, "Duplicate value");

    if (err.name === "CastError" || err.status === 400)
        return fail(res, 400, "Invalid input");

    console.log(err.message);
    fail(res, 500, "Server error");
});

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch(err => console.log(err.message));