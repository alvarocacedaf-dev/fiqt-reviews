import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

process.loadEnvFile('.env.local');
const bank = JSON.parse(await readFile('data/question-banks/pi524-final.json', 'utf8'));
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } });
const { data: bucket, error } = await db.storage.getBucket('admin-worksheets');
if (error || !bucket || bucket.public) throw new Error('Se requiere el bucket privado admin-worksheets.');
const store = db.storage.from(bucket.id);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const queue = [...bank.questions];
async function upload() {
  while (queue.length) {
    const q = queue.shift();
    if (!/^pi524-final-20\d\d-\d-q\d+$/.test(q.id) || q.assetPath !== 'question-bank/pi524-final/v1/' + q.id + '.jpg')
      throw new Error('Ruta inesperada');
    const bytes = await readFile('tmp/pi524/questions/' + q.id + '.jpg');
    if (hash(bytes) !== q.sha256) throw new Error('Hash local inválido ' + q.id);
    const result = await store.upload(q.assetPath, bytes, { contentType: 'image/jpeg', upsert: false });
    if (result.error && !/already exists|duplicate/i.test(result.error.message)) throw result.error;
    const { data, error } = await store.download(q.assetPath);
    if (error || !data || hash(Buffer.from(await data.arrayBuffer())) !== q.sha256)
      throw new Error('No se pudo verificar ' + q.id);
    console.log('Verificada', q.id);
  }
}
await Promise.all(Array.from({ length: 3 }, upload));
console.log(bank.questions.length, 'preguntas verificadas en el bucket privado.');
