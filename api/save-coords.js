import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const points = req.body; // Ожидаем массив точек
    if (!Array.isArray(points)) {
      return res.status(400).json({ error: 'Payload must be an array of points' });
    }

    const sql = neon(process.env.DATABASE_URL);
    
    // Разбиваем на батчи по 200 штук
    const batchSize = 200;
    for (let i = 0; i < points.length; i += batchSize) {
      const batch = points.slice(i, i + batchSize);
      const values = batch
        .filter(p => p.x !== undefined && p.y !== undefined && p.z !== undefined)
        .map(p => `(${p.x}, ${p.y}, ${p.z}, 'Массовый импорт Vercel')`)
        .join(',');

      if (values.length > 0) {
        await sql.raw(`INSERT INTO Coordinates (x, y, z, description) VALUES ${values};`);
      }
    }

    return res.status(200).json({ success: true, message: `${points.length} points imported successfully!` });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
