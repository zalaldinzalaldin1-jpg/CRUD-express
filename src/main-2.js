import express from 'express';
import mongoose from 'mongoose';
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/kitoblarDB');
    console.log('MongoDB connect');
  } catch (error) {
    console.error('MongoDB ga ulanishda xatolik yuz berdi:', error);
  }
};
connectDB();

const kitobSchema = new mongoose.Schema({
  nomi: { type: String, required: true, trim: true },
  muallif: { type: String, required: true, trim: true },
  janr: { type: String, trim: true },
  nashrYili: { type: Number, min: 1800, max:2024},
  sahifalar: { type: Number, min: 1 },
  holat: { type: String, enum: ['mavjud', 'olingan'], default: 'mavjud' },
  olgOdam: { type: String, default: null }
}, { timestamps: true });

const Kitob = mongoose.model('Kitob', kitobSchema);

const app = express();
app.use(express.json());

app.get('/api/kitoblar', async (req, res) => {
  try {
    const { janr, muallif } = req.query;
    let filter = {};
    if (janr) filter.janr = janr;
    if (muallif) filter.muallif = muallif;
    const kitoblar = await Kitob.find(filter);
    res.json(kitoblar);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.get('/api/kitoblar/mavjud', async (req, res) => {
  try {
    const kitoblar = await Kitob.find({ holat: 'mavjud' });
    res.json(kitoblar);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/kitoblar/olingan', async (req, res) => {
  try {
    const kitoblar = await Kitob.find({ holat: 'yok' });
    res.json(kitoblar);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/kitoblar/:id', async (req, res) => {
  try {
    const kitob = await Kitob.findById(req.params.id);
    if (!kitob) return res.status(404).json({ message: 'Kitob topilmadi' });
    res.json(kitob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.post('/api/kitoblar', async (req, res) => {
  try {
    const kitob = new Kitob(req.body);
    const saqlanganKitob = await kitob.save();
    res.status(201).json(saqlanganKitob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/kitoblar/:id', async (req, res) => {
  try {
    const yangilanganKitob = await Kitob.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!yangilanganKitob) return res.status(404).json({ message: 'Kitob topilmadi' });
    res.json(yangilanganKitob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/kitoblar/:id', async (req, res) => {
  try {
    const deletedKitob = await Kitob.findByIdAndDelete(req.params.id);
    if (!deletedKitob) return res.status(404).json({ message: 'Kitob topilmadi' });
    res.json({ message: 'Kitob ochirildi' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/kitoblar/:id/ol', async (req, res) => {
  try {
    const kitob = await Kitob.findById(req.params.id);
    if (!kitob) return res.status(404).json({ message: 'Kitob topilmadi' });
    if (kitob.holat === 'olingan') return res.status(400).json({ message: 'Kitob yok' });

    kitob.holat = 'yok';
    kitob.olgOdam = req.body.olgOdam || 'Nomalum';
    await kitob.save();

    res.json(kitob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/kitoblar/:id/qaytarish', async (req, res) => {
  try {
    const kitob = await Kitob.findById(req.params.id);
    if (!kitob) return res.status(404).json({ message: 'Kitob topilmadi' });
    if (kitob.holat === 'mavjud') return res.status(400).json({ message: 'Kitob bor' });

    kitob.holat = 'bor';
    kitob.olgOdam = null;
    await kitob.save();

    res.json(kitob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server runnin on port:${PORT}`));