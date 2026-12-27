// Closed grammar. Only numbers, parentheses and the operators below are accepted.
const invalid = 'Revisa los números, operadores y paréntesis de la operación.';
function evaluate(s: string) {
  let i = 0;
  function take(char: string) {
    while (s[i] === ' ') i++;
    if (s[i] !== char) return false;
    i++;
    return true;
  }
  function factor(): number {
    if (take('-')) return -factor();
    if (take('+')) return factor();
    let n: number;
    if (take('(')) {
      n = sum();
      if (!take(')')) throw Error(invalid);
    } else if (take('√')) {
      if (!take('(')) throw Error(invalid);
      const value = sum();
      if (!take(')')) throw Error(invalid);
      if (value < 0) throw Error('La raíz cuadrada de un número negativo no es real.');
      n = Math.sqrt(value);
    } else {
      const token = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(s.slice(i));
      if (!token) throw Error(invalid);
      n = Number(token[0]);
      i += token[0].length;
      if (Number.isInteger(n) && !Number.isSafeInteger(n)) throw Error('El número es demasiado grande para calcularlo con precisión.');
    }
    if (take('^')) {
      const exponent = factor();
      if (!n && exponent <= 0) throw Error('Potencia de cero no definida.');
      n = n ** exponent;
    }
    return checked(n);
  }
  function product() {
    let n = factor();
    while (true) {
      if (take('*')) n *= factor();
      else if (take('/')) {
        const divisor = factor();
        if (divisor === 0) throw Error('No se puede dividir entre cero.');
        n /= divisor;
      } else return n;
      checked(n);
    }
  }
  function sum() {
    let n = product();
    while (true) {
      if (take('+')) n += product();
      else if (take('-')) n -= product();
      else return n;
      checked(n);
    }
  }
  const result = sum();
  if (i !== s.length) throw Error(invalid);
  return result;
}

function checked(n: number) {
  if (!Number.isFinite(n)) throw Error('El resultado está fuera del rango de números reales admitido.');
  return n;
}
function format(n: number) {
  return String(Number.isInteger(n) ? checked(n) : Number(checked(n).toPrecision(15))).replace('.', ',');
}

// Scale and offset to the base unit of each family.
type Unit = [string, number, string, number?];
const units = new Map<string, Unit>();
function unit(names: string, family: string, scale: number, symbol: string, offset = 0) {
  for (const name of names.split(' ')) units.set(name, [family, scale, symbol, offset]);
}
unit('kg kilo kilos kilogramo kilogramos','masa',1000,'kg');
unit('g gr gramo gramos','masa',1,'g');
unit('mg miligramo miligramos','masa',0.001,'mg');
unit('km kilometro kilometros','longitud',1000,'km');
unit('m metro metros','longitud',1,'m');
unit('cm centimetro centimetros','longitud',0.01,'cm');
unit('mm milimetro milimetros','longitud',0.001,'mm');
unit('l litro litros','volumen',1,'L');
unit('ml mililitro mililitros','volumen',0.001,'mL');
unit('h hora horas','tiempo',3600,'h');
unit('min minuto minutos','tiempo',60,'min');
unit('s segundo segundos','tiempo',1,'s');
unit('k kelvin kelvins','temperatura',1,'K');
unit('c celsius centigrados','temperatura',1,'°C',273.15);
unit('f fahrenheit','temperatura',5/9,'°F',459.67);

export function calculate(input: string): string | null {
  if (input.length > 250) return null;
  const s = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f¿?¡]/g,'')
    .replace(/,/g,'.').replace(/−/g,'-').replace(/\s+/g,' ').trim()
    .replace(/^(?:hola |rigoberto |cuanto es |cuanto da |cuanto vale |calcula(?:me)? |resuelve |convierte |convertir |a cuanto equivale[n]? |cual es |el |la )+/,'')
    .replace(/(?: por favor|=|\?)$/,'').trim();
  try {
    const conversion = /^(?:cuantos? ([a-z]+) hay en )?(-?(?:\d+\.?\d*|\.\d+))\s*(?:grados? )?°?\s*([a-z]+)(?: (?:a|en) (?:grados? )?°?\s*([a-z]+))?$/.exec(s);
    if (conversion && (!!conversion[1] !== !!conversion[4])) {
      const from = units.get(conversion[3]);
      const to = units.get(conversion[1] || conversion[4]);
      if (!from || !to) return null;
      if (from[0] !== to[0]) return 'Esas unidades miden magnitudes distintas.';
      const base = (Number(conversion[2]) + (from[3] ?? 0)) * from[1];
      if (from[0] === 'temperatura' && base < 0) return 'La temperatura está por debajo del cero absoluto.';
      const value = base / to[1] - (to[3] ?? 0);
      return format(from[0] === 'temperatura' ? Number(value.toFixed(10)) : value) + ' ' + to[2];
    }
    const percent = /^(-?\d+(?:\.\d+)?)\s*(?:%|por ciento)\s*(?:de|del)\s*(-?\d+(?:\.\d+)?)$/.exec(s);
    if (percent) return format(Number(percent[1]) / 100 * Number(percent[2]));
    const expr = s.replace(/dividido por/g,'/').replace(/^raiz(?: cuadrada)? de (.+)$/, '√($1)')
      .replace(/√\s*(\d+(?:\.\d+)?)/g,'√($1)')
      .replace(/\bmas\b/g,'+').replace(/\bmenos\b/g,'-').replace(/\bpor\b|[×x]/g,'*')
      .replace(/\b(?:dividido (?:entre|por)|entre)\b|÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3');
    if (!/^[\d. ()+\-*/^√]+$/.test(expr) || !/\d/.test(expr) || !/[+*/^√]|\d\s*-/.test(expr)) return null;
    return format(evaluate(expr));
  } catch (error) {
    return error instanceof Error ? error.message : invalid;
  }
}
