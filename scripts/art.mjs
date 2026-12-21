// Original layered alpine woodcut. Rebuild with node scripts/art.mjs.
import { writeFileSync } from "node:fs";
let seed = 543;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 240" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#467b80"/><stop offset="1" stop-color="#d0edc9"/></linearGradient><linearGradient id="fade"><stop stop-color="#122e30"/><stop offset=".65" stop-color="#133131" stop-opacity="0"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h1100v240H0z"/><circle cx="855" cy="88" r="48" fill="#ffdfad"/><circle cx="855" cy="88" r="57" stroke="#fff8cd" fill="none" opacity=".3"/>`;
for (let i = 0; i < 22; i++) {
  let x = rand() * 1100,
    y = rand() * 107 + 25;
  s +=
    '<ellipse fill="#dff1de" opacity=".24" cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    (rand() * 90 + 18) +
    '" ry="' +
    (rand() * 2 + 0.5) +
    '"/>';
}
s +=
  '<path fill="#598486" d="M300 200 543 118 610 100 683 47 709 43 768 84 803 101 953 167V240H300Z"/><path fill="#d7e8da" d="M607 103 683 47 709 43 767 84 740 74 755 90 716 65 721 78 699 57 683 84 684 66 649 94 668 71Z"/>';
for (let j = 0; j < 4; j++) {
  const color = ["#487676", "#305e62", "#1e494c", "#103436"][j];
  let d = "M0 240",
    trees = "";
  for (let x = 0; x <= 1105; x += 5) {
    let y =
      131 +
      j * 34 +
      Math.sin(x / 114 + j * 0.75) * 33 +
      Math.sin(x / 45 + j) * 8 +
      rand() * 6 -
      Math.max(0, x - 930) * 0.44;
    d += "L" + x + " " + Math.round(y);
    if (j > 0 && rand() > 0.2) {
      let h = rand() * rand() * j * 9 + 3;
      if (x > 970 && j === 3) h *= 3;
      trees +=
        '<path transform="translate(' +
        x +
        " " +
        Math.round(y + 4) +
        ") scale(" +
        (h / 100).toFixed(2) +
        ')" d="M0-100 11-64 6-67 17-38 10-41 24 0H-24L-10-41-17-38-6-67-11-64Z"/>';
    }
  }
  s += '<g fill="' + color + '"><path d="' + d + 'V240Z"/>' + trees + "</g>";
}
s +=
  '<path stroke="#254345" fill="none" stroke-width="2" d="M782 50q7 0 10 6 3-7 10-7m-52-21q6 1 9 5 2-5 8-6m-19 20q5 0 8 4 3-5 8-5"/><path fill="url(#fade)" d="M0 0h1100v240H0z"/></svg>';
writeFileSync("public/ridge.svg", s);
