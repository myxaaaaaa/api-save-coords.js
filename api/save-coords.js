import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
    // Разрешаем только POST-запросы от твоего Lua-скрипта
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    try {
        // Подключаемся к базе данных (Vercel сам подставит DATABASE_URL)
        const sql = neon(process.env.DATABASE_URL);
        
        // Получаем координаты из скрипта
        const { x, y, z, description } = req.body;

        if (x === undefined || y === undefined || z === undefined) {
            return res.status(400).json({ error: 'Missing coordinates' });
        }

        // Записываем в таблицу, которую ты уже создал
        await sql`
            INSERT INTO Coordinates (x, y, z, description) 
            VALUES (${x}, ${y}, ${z}, ${description});
        `;

        return res.status(200).json({ success: true, message: 'Coordinates saved!' });
    } catch (error) {
        console.error('Database Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
