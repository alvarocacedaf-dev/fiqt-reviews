import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('assistant privacy, throttling, moderation and publication', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('12345678-0000-0000-0000-000000000000');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    grant usage on schema auth to authenticated;
    create function public.is_owner() returns boolean language sql stable as $$ select coalesce(current_setting('test.owner',true),'false')='true' $$;
  `);
  const sql = await readFile('supabase/migrations/073_fiqt_assistant.sql', 'utf8');
  await db.exec(sql);
  await db.exec(sql);
  const guard = await readFile('supabase/migrations/074_assistant_usage.sql','utf8');
  await db.exec(guard);
  await db.exec(guard);
  const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
  const submit = async q => (await rows('select public.submit_assistant_question($1) as ok',[q]))[0].ok;
  const save = (entry, id = null) => rows('select public.save_assistant_entry($1::jsonb, $2)',[JSON.stringify(entry),id]);
  const entry = { id: 'new', question: '¿Cómo pruebo?', aliases: ['probar'], answer: 'Respuesta de prueba', enabled: true };
  await db.exec('set role anon');
  await assert.rejects(rows('select * from public.assistant_knowledge()'));
  await assert.rejects(submit('Mi duda'));
  const check = async q => (await rows('select assistant_check($1) as result',[q]))[0].result.status;
  await assert.rejects(check('hola'));
  await db.exec("set role authenticated; set test.uid='12345678-0000-0000-0000-000000000000'");
  await assert.rejects(submit('¿Te gusta jugar?'));
  await assert.rejects(submit('Contacto a@b.com'));
  await assert.rejects(submit('Mi teléfono 123 456 789'));
  await assert.rejects(save(entry));
  await assert.rejects(rows('select * from assistant_limits'));
  assert.equal(await submit('Mi duda'), true);
  assert.equal(await submit('mi   DUDA?'), true);
  assert.deepEqual(await rows('select * from assistant_pending'), []);
  assert.deepEqual(await rows('delete from assistant_pending returning id'), []);
  for (let n = 0; n < 8; n++) assert.equal(await submit('Mi duda'), true);
  assert.equal(await submit('Mi duda'), false);
  await db.exec("set test.owner='true'");
  const pending = await rows('select * from assistant_pending');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].hits, 10);
  await assert.rejects(save({...entry, answer:''}, pending[0].id));
  await save(entry, pending[0].id);
  await assert.rejects(save(entry, pending[0].id));
  assert.deepEqual(await rows('select * from assistant_pending'), []);
  await save({ ...entry, id: 'verify', enabled: false });
  await db.exec("set test.owner='false'");
  assert.deepEqual(await rows('select * from assistant_entries'), []);
  const published = await rows('select * from assistant_knowledge() order by id');
  assert.deepEqual(published[0], { ...entry, path:null });
  assert.deepEqual(published[1], { id:'verify', question:'', answer:'', aliases:[], path:null, enabled:false });
  for (const q of ['2+2','¿Cómo te llamas?', 'Explica la entropía','¿Qué es un juego de suma cero?', 'Duda desconocida'])
    assert.equal(await check(q),'ok');
  assert.equal(await check('duda desconocida?'),'repeat');
  for(let i=0;i<4;i++) assert.equal(await check('tema '+i),'ok');
  assert.equal(await check('tema 5'),'rate');
  const advance = async duration => db.exec(`reset role; update assistant_usage set recent='{}',
    strikes=array(select a-interval '${duration}' from unnest(strikes) a),
    blocked_until=blocked_until-interval '${duration}'; set role authenticated`);
  await advance('1 minute');
  for(let i=1;i<=12;i++){
    const duration = ({5:'15 minutes',8:'1 hour',12:'24 hours'})[i];
    assert.equal(await check('¿Te gusta jugar?'),duration?'blocked':i>=3?'warning':'reminder');
    if(duration){
      assert.equal(await check('2+2'),'blocked');
      assert.deepEqual(await rows('delete from assistant_usage returning user_id'),[]);
      if(i<12) await advance(duration);
    }
  }
  await db.exec("set test.owner='true'");
  assert.equal((await rows('delete from assistant_usage returning user_id')).length,1);
  assert.equal(await check('2+2'),'ok');
});
