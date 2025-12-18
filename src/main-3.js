import express from 'express';
import mongoose from 'mongoose';

const app = express();
mongoose.connect('mongodb://localhost/mahsulotDB')
    .then(() => console.log('MongoDB connected'))
    .catch(error => console.error('MongoDB ulanishda xato yuz berdi:', error));

const { Schema, model } = mongoose;

const mahsulotSchema = new Schema({
    nomi: {
        type: String,
        required: true,
        minlength: 3
    },
    narx: {
        type: Number,
        required: true,
        min: 0.01
    },
    kategoriya: {
        type: String,
        required: true,
        enum: ['elektronika', 'kiyim', 'ozik-ovkat', 'boshka']
    },
    miqdor: {
        type: Number,
        required: true,
        min: 0
    },
    tavsif: {
        type: String
    }
}, {
    timestamps: true,
    versionKey: false
});

const Mahsulot = model('Mahsulot', mahsulotSchema);

app.get('/api/mahsulotlar', async (req, res) => {
    try {
        const { kategoriya, minNarx, maxNarx } = req.query;
        const filter = {};

        if (kategoriya) filter.kategoriya = kategoriya;

        if (minNarx || maxNarx) {
            filter.narx = {};
            if (!isNaN(minNarx)) filter.narx.$gte = Number(minNarx);
            if (!isNaN(maxNarx)) filter.narx.$lte = Number(maxNarx);
        }

        const mahsulotlar = await Mahsulot.find(filter);
        res.json(mahsulotlar);

    } catch (err) {
        res.status(500).json({ message: 'Server xato yuz berdi' });
    }
});

app.get('/api/mahsulotlar/tugagan', async (req, res) => {
    try {
        const tugagan = await Mahsulot.find({ miqdor: 0 });
        res.json(tugagan);
    } catch (err) {
        res.status(500).json({ message: 'Server xato yuz berdi' });
    }
});

app.get('/api/mahsulotlar/eng-qimmat', async (_req, res) => {
    try {
        const top5 = await Mahsulot.find()
            .sort({ narx: -1 })
            .limit(5);
        res.json(top5);
    } catch (err) {
        res.status(500).json({ message: 'Server xato yuz berdi' });
    }
});

app.get('/api/mahsulotlar/:id', async (req, res) => {
    try {
        const mahsulot = await Mahsulot.findById(req.params.id);
        if (!mahsulot)
            return res.status(404).json({ message: 'Mahsulot topilmadi' });

        res.json(mahsulot);
    } catch (err) {
        res.status(400).json({ message: 'Notogri ID' });
    }
});

app.post('/api/mahsulotlar', async (req, res) => {
    try {
        const { nomi, narx, kategoriya, miqdor, tavsif } = req.body;

        const yangiMahsulot = new Mahsulot({
            nomi,
            narx,
            kategoriya,
            miqdor,
            tavsif
        });

        await yangiMahsulot.save();
        res.status(201).json(yangiMahsulot);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.put('/api/mahsulotlar/:id', async (req, res) => {
    try {
        const updateData = {};
        const fields = ['nomi', 'narx', 'kategoriya', 'miqdor', 'tavsif'];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        const mahsulot = await Mahsulot.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!mahsulot)
            return res.status(404).json({ message: 'Mahsulot topilmadi' });

        res.json(mahsulot);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.delete('/api/mahsulotlar/:id', async (req, res) => {
    try {
        const mahsulot = await Mahsulot.findByIdAndDelete(req.params.id);
        if (!mahsulot)
            return res.status(404).json({ message: 'Mahsulot topilmadi' });

        res.json({ message: 'Mahsulot ochirildi' });

    } catch (err) {
        res.status(500).json({ message: 'Server xatosi' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});