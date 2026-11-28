// Numbers that roll like a mechanical counter: each digit is a column of 0 to 9 that turns to its value.
export function roller(el, digits) {
  el.textContent = '';
  el.classList.add('roll');
  el.setAttribute('aria-hidden', 'true');
  const cols = [];
  for (let i = 0; i < digits; i++) {
    const c = document.createElement('span'); c.className = 'roll-c';
    const s = document.createElement('span'); s.className = 'roll-s';
    s.innerHTML = '0123456789'.split('').map((d) => `<span>${d}</span>`).join('');
    c.append(s); el.append(c); cols.push({ c, s, v: -1 });
  }
  let last = null;
  return (n) => {
    if (n === last) return; last = n;
    const str = String(n).padStart(digits, ' ');
    cols.forEach((col, i) => {
      const ch = str[i];
      col.c.style.display = ch === ' ' ? 'none' : '';
      if (ch === ' ') return;
      const d = +ch;
      if (d !== col.v) { col.v = d; col.s.style.transform = `translate3d(0, ${-d * 10}%, 0)`; }
    });
  };
}
