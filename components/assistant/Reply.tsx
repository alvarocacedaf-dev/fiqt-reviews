import { useMemo } from 'react';
import { calculate } from '@/lib/assistant/calculator';
import { destinations, type Entry } from '@/lib/assistant/knowledge';
import { findAnswer, phrase } from '@/lib/assistant/match';
import { Icon } from '@/components/ui/Icon';

export function Reply({ question, entries, ask }: { question: string; entries: Entry[]; ask: (q: string) => void }) {
  const result = useMemo(() => calculate(question) ?? findAnswer(question, entries), [question, entries]);
  if (typeof result === 'string') return <p><strong>Calculadora</strong> · {result}</p>;
  const { answer, suggestions } = result;
  if (answer) return <>
    <p className="whitespace-pre-line">{answer.answer}</p>
    {answer.path && Object.hasOwn(destinations, answer.path) &&
      <a className="mt-3 inline-flex items-center gap-2 font-bold text-royal hover:underline" href={answer.path}>
        {destinations[answer.path]} <Icon name="arrow-right" className="h-4 w-4" />
      </a>}
  </>;
  if (/^(rigoberto|como se llama el gat(?:o|ito)|(?:hola|buenas|buenos dias|buenas tardes|ayuda|como te llamas|quien eres|quien es)(?: rigoberto)?)$/.test(phrase(question))) return <p>¡Hola! Soy RIGOBERTO, el gato asistente de FIQT. Puedes preguntarme cómo verificar tus cursos o dónde encontrar tus planchas.</p>;
  if (suggestions.length === 0) return <p>Todavía no tengo una respuesta para esa duda. Prueba con otras palabras o indica qué sección estás usando.</p>;
  return <div className="space-y-2">
    <p>¿Te refieres a alguna de estas preguntas?</p>
    {suggestions.map(item => <button type="button" className="block text-left font-semibold text-royal hover:underline" key={item.id} onClick={() => ask(item.question)}>{item.question}</button>)}
  </div>;
}
