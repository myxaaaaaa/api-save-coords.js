import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
    // Разрешаем только POST-запросы
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    try {
        // Подключаемся к базе по нашей переменной
        const sql = neon(process.env.DATABASE_URL);
        
        // Получаем данные из тела запроса, отправленные Lua-скриптом
        const { x, y, z, description } = req.body;

        // Валидация
        if (x === undefined || y === undefined || z === undefined) {
            return res.status(400).json({ error: 'Missing coordinates (x, y, z)' });
        }

        // Записываем одну строку в таблицу
        await sql`
            INSERT INTO Coordinates (x, y, z, description) 
            VALUES (${x}, ${y}, ${z}, ${description});
        `;

        // Возвращаем успешный ответ скрипту
        return res.status(200).json({ success: true, message: 'Coordinates saved!' });
    } catch (error) {
        console.error('Database Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
