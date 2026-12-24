const nf = (d: number) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
export const zahl1 = (x: number) => nf(1).format(x);
export const zahl0 = (x: number) => nf(0).format(x);
export const euro = (x: number) => `${nf(2).format(x)} €`;
/** Differenz mit Vorzeichen in Prozentpunkten, z. B. „+4,2 Prozentpunkte“. */
export const differenzPp = (x: number) => `${x > 0.049 ? "+" : x < -0.049 ? "−" : "±"}${zahl1(Math.abs(x))} Prozentpunkte`;
