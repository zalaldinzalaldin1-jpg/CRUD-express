import express from "express";
import mongoose from "mongoose";

const app = express();
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/talabalar_db")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

const talabaSchema = new mongoose.Schema({
    ism: { type: String, required: true, trim: true },
    familiya: { type: String, required: true, trim: true },
    yosh: { type: Number, min: 16, max: 30, required: true },
    guruh: { type: String, required: true },
    kurs: { type: Number, min: 1, max: 4, required: true },
    ball: { type: Number, min: 0, max: 100, required: true }
}, { timestamps: true, versionKey: false });

const Talaba = mongoose.model("Talaba", talabaSchema);

app.get("/api/talabalar/otlichniklar", async (_req, res) => {
    try {
        const talabalar = await Talaba.find({ ball: { $gt: 60 } });
        res.json(talabalar);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/api/talabalar/:id", async (req, res) => {
    try {
        const talaba = await Talaba.findById(req.params.id);
        if (!talaba) {
            return res.status(404).json({ error: "Talaba topilmadi" });
        }
        res.json(talaba);
    } catch (err) {
        res.status(400).json({ error: "Notogri ID" });
    }
});

app.get("/api/talabalar", async (req, res) => {
    try {
        const filter = {};
        if (req.query.guruh) filter.guruh = req.query.guruh;
        if (req.query.kurs) filter.kurs = Number(req.query.kurs);

        let query = Talaba.find(filter);
        if (req.query.sort === "ball") query = query.sort({ ball: -1 });

        const talabalar = await query;
        res.json(talabalar);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/talabalar", async (req, res) => {
    try {
        const talaba = new Talaba(req.body);
        await talaba.save();
        res.status(201).json(talaba);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.patch("/api/talabalar/:id", async (req, res) => {
    try {
        const talaba = await Talaba.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!talaba) return res.status(404).json({ error: "Talaba topilmadi" });
        res.json(talaba);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete("/api/talabalar/:id", async (req, res) => {
    try {
        const talaba = await Talaba.findByIdAndDelete(req.params.id);
        if (!talaba) return res.status(404).json({ error: "Talaba topilmadi" });
        res.json({ message: "Talaba ochirildi" });
    } catch (err) {
        res.status(400).json({ error: "Notogri ID" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port:${PORT}`);
});
