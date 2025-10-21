export type CardType = 'DINERS'|'MASTERCARD'|'VISA'|'UNKNOWN';

export function detectCardType(n: string): CardType {
  const s = n.replace(/\D/g,'');
  if (/^(300|301|302|303|36|38)\d{12}$/.test(s)) return 'DINERS';
  if (/^(5[1-5])\d{14}$/.test(s)) return 'MASTERCARD';
  if (/^(4539|4556|4916|4532|4929|4485|4716)\d{12}$/.test(s)) return 'VISA';
  return 'UNKNOWN';
}

export function luhnValid(n: string): boolean {
  const s = n.replace(/\D/g,'');
  let sum = 0, dbl = false;
  for (let i = s.length - 1; i >= 0; i--) {
    let d = +s[i];
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d; dbl = !dbl;
  }
  return s.length>0 && sum % 10 === 0;
}
