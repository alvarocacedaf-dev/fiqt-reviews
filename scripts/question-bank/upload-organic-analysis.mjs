import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

process.loadEnvFile('.env.local');
const source = process.argv[2];
if (!source) throw new Error('Indica la ruta al PDF del análisis.');
const bytes = await fs.readFile(source);
if (bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error('El archivo no es un PDF.');
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data: bucket, error } = await db.storage.getBucket('admin-worksheets');
if (error || !bucket || bucket.public) throw new Error('Se requiere el bucket privado admin-worksheets.');
const asset = 'exam-analysis/qu328-final/Analisis_final_Quimica_Organica_I_2018-2026.pdf';
const { error: uploadError } = await db.storage.from('admin-worksheets').upload(asset, bytes, { contentType: 'application/pdf', upsert: true });
if (uploadError) throw uploadError;
const { data, error: readError } = await db.storage.from('admin-worksheets').download(asset);
const hash = buffer => createHash('sha256').update(buffer).digest('hex');
if (readError || !data || hash(Buffer.from(await data.arrayBuffer())) !== hash(bytes)) throw new Error('Verificación remota fallida.');
console.log(`PDF privado subido y verificado: ${bytes.length} bytes; SHA256 ${hash(bytes)}`);
