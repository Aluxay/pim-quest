/* Generadores de ejercicios de cálculo con parámetros aleatorios (PIM Quest).
   Cada generador devuelve {q, a, tol, dec, steps[], h, help, s, err?, miss?}.
   steps: desarrollo paso a paso con los números reemplazados (KaTeX entre $...$).
   miss: errores típicos [valor que da ese error, explicación]; sirven para diagnosticar la respuesta. */
(function (G) {
  const R = String.raw;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const N = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', '{,}');
  const P = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');  // número en el texto (fuera de fórmulas)
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const g1 = (s, k) => 1 / (1 + (s / k) ** 2);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const plus = a => a.join('+').replace(/\+-/g, '-');
  const par = x => (x < 0 ? `(${x})` : `${x}`);

  const gens = [
  { id: 'g-ventana', u: 1, name: 'Ventana de visualización', make() {
      const W = pick([80, 120, 160, 200, 240, 320, 400]), L = pick([-40, 0, 20, 40, 60, 80, 100]);
      const lo = L - W / 2, hi = L + W / 2;
      const r = pick([lo - 20, lo + W * 0.125, lo + W * 0.25, L, lo + W * 0.75, hi + 30].map(Math.round));
      const raw = 255 * (r - lo) / W, s = Math.round(clamp(raw, 0, 255));
      const lo2 = L - W, noHalf = Math.round(clamp(255 * (r - lo2) / (2 * W), 0, 255));
      const steps = [R`**Idea.** La ventana reparte los 256 grises del monitor sólo entre $L-\tfrac W2$ y $L+\tfrac W2$; lo que queda fuera se ve negro o blanco.`,
        R`**Extremos de la ventana.** Inferior: $L-\tfrac W2=${L}-\tfrac{${W}}{2}=${lo}$ HU. Superior: $L+\tfrac W2=${L}+\tfrac{${W}}{2}=${hi}$ HU.`];
      if (r <= lo) steps.push(R`**Compara.** $r=${r}$ HU es menor o igual que el extremo inferior (${lo} HU): queda bajo la ventana y se satura a negro, $s=0$.`);
      else if (r >= hi) steps.push(R`**Compara.** $r=${r}$ HU es mayor o igual que el extremo superior (${hi} HU): queda sobre la ventana y se satura a blanco, $s=255$.`);
      else steps.push(R`**Compara.** $r=${r}$ HU está dentro de la ventana, así que se usa la recta que va de 0 a 255.`,
        R`**Fórmula.** $s=\dfrac{255}{W}\,\big(r-(L-\tfrac W2)\big)$: cuánto avanzó $r$ desde el extremo inferior, por los niveles que corresponden a cada HU.`,
        R`**Reemplaza.** $s=\dfrac{255}{${W}}\,(${r}-(${lo}))=\dfrac{255\cdot${r - lo}}{${W}}=${N(raw, 2)}$.`,
        R`**Redondea.** El monitor sólo tiene niveles enteros: $s=${s}$.`);
      steps.push(R`**Qué significa.** Cada HU vale $255/${W}=${N(255 / W, 2)}$ niveles de gris: con una ventana más angosta, cada HU recibe más contraste.`);
      return { q: R`CT desplegada con ventana $W=${W}$ HU y nivel $L=${L}$ HU en un monitor de 8 bits. ¿Qué nivel de gris $s$ recibe un vóxel de $r=${r}$ HU? (redondea al entero)`,
        a: s, tol: 1, dec: 0, steps,
        h: 'Primero calcula los extremos de la ventana.', help: R`$s=\frac{255}{W}\big(r-(L-\tfrac W2)\big)$, saturado a $[0,255]$`,
        s: [['p1', 1], ['g1', 7]], err: 'Olvidar dividir W por 2',
        miss: [[noHalf, R`Parece que usaste $L-W$ como extremo inferior: hay que restar **la mitad** del ancho, $W/2$.`],
          [Math.round(255 * r / W), R`Parece que no restaste el extremo inferior: se cuenta desde $L-\tfrac W2$, no desde 0 HU.`],
          [Math.round(raw), R`Calculaste bien la recta, pero el valor quedó fuera de $[0,255]$: fuera de la ventana se **satura** a 0 o 255.`]] };
  } },
  { id: 'g-potencia', u: 2, name: 'Ley de potencia', make() {
      const g = pick([0.4, 0.5, 0.6, 1.5, 2, 2.5, 3]), r = pick([51, 102, 153, 204]);
      const rh = r / 255, p = rh ** g, s = 255 * p;
      return { q: R`Imagen de 8 bits con $s=255\,(r/255)^{\gamma}$ y $\gamma=${N(g, 1)}$. Calcula $s$ para $r=${r}$ (1 decimal).`,
        a: s, tol: 0.15, dec: 1,
        steps: [R`**Idea.** La curva trabaja entre 0 y 1: se normaliza, se eleva a $\gamma$ y se vuelve a la escala 0–255.`,
          R`**Normaliza.** $\hat r=\dfrac{r}{255}=\dfrac{${r}}{255}=${N(rh, 3)}$.`,
          R`**Eleva a $\gamma$.** $\hat r^{\gamma}=${N(rh, 3)}^{${N(g, 1)}}=${N(p, 4)}$ (en la calculadora, la tecla $x^y$).`,
          R`**Vuelve a 0–255.** $s=255\cdot${N(p, 4)}=${N(s, 1)}$.`,
          g < 1 ? R`**Qué significa.** Con $\gamma<1$ queda $s>r$ ($${N(s, 1)}>${r}$): la curva aclara y separa los grises oscuros.` : R`**Qué significa.** Con $\gamma>1$ queda $s<r$ ($${N(s, 1)}<${r}$): la curva oscurece y separa los grises claros.`],
        h: 'Normaliza r a [0, 1] antes de elevar.', help: R`$\hat r=r/255,\ s=255\,\hat r^{\gamma}$`, s: [['p1', 1], ['0301', 6]],
        miss: [[r ** g, R`Elevaste $r$ sin normalizar: primero se divide por 255, se eleva, y luego se multiplica por 255.`],
          [p, R`Te faltó el último paso: multiplicar por 255 para volver a la escala de 8 bits.`],
          [255 * rh ** (1 / g), R`Usaste $1/\gamma$ como exponente: el exponente es $\gamma=${N(g, 1)}$.`]] };
  } },
  { id: 'g-ganancia-pot', u: 2, name: 'Ganancia local de la ley de potencia', make() {
      const g = pick([0.5, 2, 3, 0.4, 1.5]), rh = pick([0.2, 0.4, 0.5, 0.6, 0.8]);
      const pw = rh ** (g - 1), v = g * pw;
      return { q: R`Con $\hat s=\hat r^{\gamma}$ y $\gamma=${N(g, 1)}$, ¿cuánto vale la ganancia local $d\hat s/d\hat r$ en $\hat r=${N(rh, 1)}$? (2 decimales)`,
        a: v, tol: 0.011, dec: 2,
        steps: [R`**Idea.** La ganancia local es la **pendiente** de la curva: cuánto se agranda la diferencia entre dos grises vecinos al pasar por ella.`,
          R`**Deriva.** $\dfrac{d\hat s}{d\hat r}=\gamma\,\hat r^{\gamma-1}$ (regla de la potencia: baja el exponente y le resta 1).`,
          R`**Exponente.** $\gamma-1=${N(g, 1)}-1=${N(g - 1, 1)}$, así que $\hat r^{\gamma-1}=${N(rh, 1)}^{${N(g - 1, 1)}}=${N(pw, 4)}$.`,
          R`**Multiplica por $\gamma$.** $${N(g, 1)}\cdot${N(pw, 4)}=${N(v, 3)}$.`,
          v > 1 ? R`**Qué significa.** Es mayor que 1: en ese tramo dos grises vecinos quedan **más** separados (se expande el contraste).` : R`**Qué significa.** Es menor que 1: en ese tramo dos grises vecinos quedan **más juntos** (se comprime el contraste).`],
        h: 'Deriva la curva.', help: R`$T'(r)=c\gamma r^{\gamma-1}$`, s: [['p1', 1], ['g1', 2]], err: 'Invertir el efecto de γ',
        miss: [[pw, R`Te faltó multiplicar por $\gamma$: la derivada de $\hat r^{\gamma}$ es $\gamma\,\hat r^{\gamma-1}$.`],
          [g * rh ** g, R`Usaste $\gamma$ como exponente: en la derivada el exponente baja a $\gamma-1$.`],
          [rh ** g, R`Calculaste el valor de la curva $\hat s$, no su pendiente: hay que derivar.`]] };
  } },
  { id: 'g-log', u: 2, name: 'Transformación logarítmica', make() {
      const r1 = pick([4, 9, 19, 49]), r2 = pick([99, 149, 199, 254]);
      const v = (1 + r2) / (1 + r1);
      return { q: R`Con $s=c\log_{10}(1+r)$, ¿cuántas veces mayor es la ganancia local en $r=${r1}$ que en $r=${r2}$? (2 decimales)`,
        a: v, tol: 0.011, dec: 2,
        steps: [R`**Idea.** La ganancia local es la derivada de la curva; se pide el cociente entre las derivadas en dos puntos.`,
          R`**Deriva.** $T'(r)=\dfrac{c}{(1+r)\ln 10}$ (la derivada de $\log_{10}x$ es $\tfrac{1}{x\ln10}$).`,
          R`**Cociente.** $\dfrac{T'(${r1})}{T'(${r2})}=\dfrac{c/[(1+${r1})\ln10]}{c/[(1+${r2})\ln10]}$: $c$ y $\ln10$ se cancelan.`,
          R`**Queda.** $\dfrac{1+${r2}}{1+${r1}}=\dfrac{${1 + r2}}{${1 + r1}}=${N(v, 2)}$.`,
          R`**Qué significa.** Los grises oscuros reciben ${P(v, 1)} veces más contraste que los claros: el logaritmo expande las sombras y comprime las luces.`],
        h: 'Escribe T′(r); la constante se cancela.', help: R`$T'(r)=\frac{c}{(1+r)\ln10}$`, s: [['p1', 2], ['0301', 5]],
        miss: [[(1 + r1) / (1 + r2), R`Invertiste el cociente: la ganancia es mayor en el gris **oscuro**, así que el resultado es mayor que 1.`],
          [Math.log10(1 + r1) / Math.log10(1 + r2), R`Dividiste los valores de la curva, no sus pendientes: hay que derivar primero.`],
          [r2 / r1, R`Te faltó el $+1$: la derivada tiene $(1+r)$ en el denominador.`]] };
  } },
  { id: 'g-ecualiza', u: 2, name: 'Ecualización (8 niveles)', make() {
      let n; do { n = Array.from({ length: 8 }, () => ri(0, 16)); } while (sum(n) < 30);
      const tot = sum(n); const k = ri(1, 6);
      const cum = sum(n.slice(0, k + 1)); const F = cum / tot, raw = 7 * F, sk = Math.round(raw);
      return { q: R`ROI con $L=8$ niveles y histograma $n=(${n.join(',\ ')})$, $N=${tot}$. ¿A qué nivel $s_k$ va el nivel $r_k=${k}$ al ecualizar?`,
        a: sk, tol: 0, dec: 0,
        steps: [R`**Idea.** La ecualización usa como curva el **histograma acumulado**: cada nivel va a $(L-1)$ por la fracción de píxeles que tienen ese nivel o uno menor.`,
          R`**Fórmula.** $s_k=\operatorname{round}\Big[(L-1)\,\dfrac{\sum_{j=0}^{k}n_j}{N}\Big]$, con $L-1=7$.`,
          R`**Acumula** las cuentas de los niveles $0$ a $${k}$: $${n.slice(0, k + 1).join('+')}=${cum}$.`,
          R`**Divide por el total.** $\dfrac{${cum}}{${tot}}=${N(F, 3)}$: el ${P(100 * F, 1)} % de los píxeles tiene nivel $\le ${k}$.`,
          R`**Multiplica por 7.** $7\cdot${N(F, 3)}=${N(raw, 2)}$.`,
          R`**Redondea** al entero más cercano: $s_{${k}}=${sk}$.`],
        h: 'Suma las cuentas hasta k y multiplica por (L − 1)/N.', help: R`$s_k=\operatorname{round}\big[(L-1)\sum_{j\le k}n_j/N\big]$`, s: [['p1', 4], ['0302', 7]], err: 'Olvidar redondear en la ecualización',
        miss: [[Math.floor(raw), R`Truncaste: hay que **redondear** al entero más cercano (${P(raw, 2)} → ${sk}).`],
          [Math.round(8 * F), R`Multiplicaste por $L=8$: se multiplica por $L-1=7$, el nivel más alto.`],
          [Math.round(7 * (cum - n[k]) / tot), R`Acumulaste sólo hasta $k-1$: la suma incluye el propio nivel $k$.`],
          [cum, R`Te faltó dividir por $N=${tot}$ y multiplicar por 7: la suma acumulada es una cuenta, no un nivel.`]] };
  } },
  { id: 'g-gan-ecu', u: 2, name: 'Ganancia local de la ecualización', make() {
      const L = pick([8, 16]), N0 = pick([64, 100, 128]), nk = ri(1, Math.round(N0 / 3));
      const p = nk / N0, v = (L - 1) * p;
      return { q: R`ROI de $N=${N0}$ píxeles con $L=${L}$ niveles. Un nivel tiene $n_k=${nk}$ píxeles. ¿Cuál es la ganancia local de la ecualización en ese nivel? (2 decimales)`,
        a: v, tol: 0.011, dec: 2,
        steps: [R`**Idea.** La curva de ecualización es $(L-1)$ por el acumulado; su pendiente (la ganancia) es $(L-1)$ por la **densidad** del nivel.`,
          R`**Probabilidad del nivel.** $p(r_k)=\dfrac{n_k}{N}=\dfrac{${nk}}{${N0}}=${N(p, 4)}$.`,
          R`**Pendiente.** $T'(r_k)=(L-1)\,p(r_k)=${L - 1}\cdot${N(p, 4)}=${N(v, 3)}$.`,
          v > 1 ? R`**Qué significa.** Mayor que 1: es un nivel frecuente y la ecualización lo **separa** de sus vecinos.` : R`**Qué significa.** Menor que 1: es un nivel poco frecuente y se **comprime**; si es una lesión pequeña, puede fundirse con sus vecinos.`],
        h: 'La pendiente de la acumulada es la densidad.', help: R`$T'(r)=(L-1)p(r)$`, s: [['p1', 3], ['g1', 2]],
        miss: [[p, R`Te faltó multiplicar por $L-1=${L - 1}$.`], [L * p, R`Multiplicaste por $L$: es por $L-1=${L - 1}$.`]] };
  } },
  { id: 'g-highboost', u: 3, name: 'Kernel high-boost', make() {
      const A = pick([1.2, 1.5, 1.8, 2, 2.5, 3]); const askSum = Math.random() < 0.4;
      const c = A - 1 / 9;
      return askSum ? { q: R`High-boost $w=A\delta-h$ con $h$ el promedio de $3\times3$ y $A=${N(A, 1)}$. ¿Cuánto vale la suma de coeficientes de $w$?`,
        a: A - 1, tol: 0.005, dec: 2,
        steps: [R`**Idea.** La suma de los coeficientes de un kernel dice qué le pasa a una zona **constante**: queda multiplicada por esa suma.`,
          R`**Impulso.** $\delta$ tiene un 1 al centro y 0 en el resto: suma 1, así que $A\delta$ suma $A$.`,
          R`**Promedio.** $h$ tiene nueve coeficientes iguales a $\tfrac19$: suma $9\cdot\tfrac19=1$.`,
          R`**Resta.** $\sum w=A\cdot1-1=${N(A, 1)}-1=${N(A - 1, 2)}$.`,
          A === 2 ? R`**Qué significa.** Con $A=2$ la suma es 1: las zonas planas conservan su brillo.` : R`**Qué significa.** Las zonas planas quedan multiplicadas por ${P(A - 1, 2)}: cambia el brillo medio.`],
        h: 'Suma de δ = 1, suma de h = 1.', help: R`$\sum w=A-1$`, s: [['p1', 6]],
        miss: [[A, R`Te faltó restar la suma del promedio, que vale 1.`], [c, R`Calculaste el coeficiente **central**, no la suma de todos.`], [A + 1, R`Sumaste en vez de restar: $w=A\delta-h$.`]] }
        : { q: R`High-boost $w=A\delta-h$ con $h$ el promedio de $3\times3$ y $A=${N(A, 1)}$. ¿Cuánto vale el coeficiente central de $w$? (3 decimales)`,
        a: c, tol: 0.002, dec: 3,
        steps: [R`**Idea.** El kernel se arma coeficiente por coeficiente: $w=A\delta-h$.`,
          R`**Centro de $A\delta$.** El impulso vale 1 al centro: $A\cdot1=${N(A, 1)}$.`,
          R`**Centro de $h$.** El promedio de $3\times3$ vale $\tfrac19=0{,}111$ en todas sus posiciones.`,
          R`**Resta.** $w_{\text{centro}}=${N(A, 1)}-0{,}111=${N(c, 3)}$.`,
          R`**Los 8 vecinos.** $0-\tfrac19=-0{,}111$ cada uno.`],
        h: 'Resta el centro del promedio.', help: R`$w=A\delta-h$`, s: [['p1', 6]],
        miss: [[A, R`Te faltó restar el centro del promedio, $\tfrac19$.`], [A - 1, R`Restaste la suma completa del promedio (1): al centro sólo se resta su coeficiente central, $\tfrac19$.`], [A + 1 / 9, R`Sumaste en vez de restar: $w=A\delta-h$.`]] };
  } },
  { id: 'g-a-k', u: 3, name: 'Relación entre A y k', make() {
      const A = pick([1.25, 1.5, 2, 2.5, 3, 5]); const k = 1 / (A - 1);
      return { q: R`El high-boost con $A=${N(A, 2)}$ equivale, salvo un factor, a $g=f+k(f-\bar f)$. ¿Cuánto vale $k$? (2 decimales)`,
        a: k, tol: 0.006, dec: 2,
        steps: [R`**Desarrolla la máscara de nitidez.** $f+k(f-\bar f)=(1+k)f-k\bar f$.`,
          R`**Divide por $k$** para que $\bar f$ quede con coeficiente 1, como en $Af-\bar f$: $\dfrac{1+k}{k}f-\bar f$.`,
          R`**Compara.** $A=\dfrac{1+k}{k}$, o sea $Ak=1+k$.`,
          R`**Despeja.** $Ak-k=1\Rightarrow k(A-1)=1\Rightarrow k=\dfrac{1}{A-1}$.`,
          R`**Reemplaza.** $k=\dfrac1{${N(A, 2)}-1}=\dfrac1{${N(A - 1, 2)}}=${N(k, 3)}$. El factor entre ambos kernels es $A-1=${N(A - 1, 2)}$.`],
        h: 'Despeja k de A = (1 + k)/k.', help: R`$A=(1+k)/k$`, s: [['p1', 6]],
        miss: [[A - 1, R`Ese es el factor entre los kernels; $k$ es su inverso: $1/(A-1)$.`], [1 / A, R`El despeje es $k=1/(A-1)$, no $1/A$.`], [A / (A - 1), R`Ese cociente es $1+k$, no $k$.`]] };
  } },
  { id: 'g-lapla', u: 3, name: 'Realce Laplaciano en un píxel', make() {
      const c0 = ri(30, 80), up = ri(10, 90), dn = ri(10, 90), lf = ri(10, 90), rt = ri(10, 90), c = pick([1, 0.5]);
      const sn = up + dn + lf + rt, lap = sn - 4 * c0, g = c0 - c * lap;
      return { q: R`Píxel central $f=${c0}$ con vecinos arriba $${up}$, abajo $${dn}$, izquierda $${lf}$, derecha $${rt}$. Aplica $g=f-c\,\nabla^2f$ (4 vecinos) con $c=${N(c, 1)}$.`,
        a: g, tol: 0.05, dec: 1,
        steps: [R`**Idea.** El Laplaciano compara el píxel con sus 4 vecinos: es negativo si el centro es más claro que su entorno y positivo si es más oscuro.`,
          R`**Suma los vecinos.** $${up}+${dn}+${lf}+${rt}=${sn}$.`,
          R`**Cuatro veces el centro.** $4\cdot${c0}=${4 * c0}$.`,
          R`**Laplaciano.** $\nabla^2f=${sn}-${4 * c0}=${lap}$.`,
          R`**Realce.** $g=f-c\,\nabla^2f=${c0}-${N(c, 1)}\cdot${par(lap)}=${N(g, 1)}$.`,
          lap < 0 ? R`**Qué significa.** El centro es más claro que su entorno ($\nabla^2f<0$), así que el realce lo aclara aún más: se acentúa el detalle.` : R`**Qué significa.** El centro es más oscuro que su entorno ($\nabla^2f>0$), así que el realce lo oscurece aún más: se acentúa el detalle.`],
        h: 'Suma los 4 vecinos y resta 4 veces el centro.', help: R`$\nabla^2f=\sum_{N_4}f-4f$`, s: [['04', 14], ['g1', 3]],
        miss: [[c0 + c * lap, R`Error de signo: con este Laplaciano (centro $-4$) el realce **resta**: $g=f-c\,\nabla^2f$.`],
          [c0 - c * (sn - c0), R`Restaste el centro una sola vez: el Laplaciano de 4 vecinos resta **4 veces** el centro.`],
          [lap, R`Ese es el Laplaciano; falta aplicar $g=f-c\,\nabla^2f$.`]] };
  } },
  { id: 'g-prom', u: 3, name: 'Promedio 3×3 y máscara de nitidez', make() {
      const v = Array.from({ length: 9 }, () => ri(10, 90)); const S = sum(v), m = S / 9, k = pick([1, 2]); const d = v[4] - m, g = v[4] + k * d;
      const m8 = (S - v[4]) / 8;
      return { q: R`Vecindad $3\times3$ (por filas): $[${v.slice(0, 3).join(',')}\,;\,${v.slice(3, 6).join(',')}\,;\,${v.slice(6).join(',')}]$. Calcula $g=f+k(f-\bar f)$ en el centro con $k=${k}$ y $\bar f$ el promedio $3\times3$. (1 decimal)`,
        a: g, tol: 0.06, dec: 1,
        steps: [R`**Idea.** La máscara de nitidez suma al píxel su "detalle": cuánto se aleja del promedio de su vecindad.`,
          R`**Suma los 9 valores** (incluido el centro): $${v.join('+')}=${S}$.`,
          R`**Promedio.** $\bar f=\dfrac{${S}}{9}=${N(m, 2)}$.`,
          R`**Detalle.** $f-\bar f=${v[4]}-${N(m, 2)}=${N(d, 2)}$.`,
          R`**Suma el detalle por $k$.** $g=${v[4]}+${k}\cdot${d < 0 ? `(${N(d, 2)})` : N(d, 2)}=${N(g, 1)}$.`,
          d > 0 ? R`**Qué significa.** El centro es más claro que su vecindad: queda todavía más claro.` : R`**Qué significa.** El centro es más oscuro que su vecindad: queda todavía más oscuro.`],
        h: 'Calcula primero el promedio de los 9 valores.', help: R`$g=f+k(f-\bar f)$`, s: [['p1', 7]],
        miss: [[v[4] + k * (v[4] - m8), R`Promediaste sólo los 8 vecinos: el promedio $3\times3$ incluye el centro (9 valores).`],
          [v[4] - k * d, R`Error de signo: se **suma** el detalle, $g=f+k(f-\bar f)$.`], [k * d, R`Ese es sólo el detalle por $k$; falta sumarle $f$.`], [m, R`Ese es el promedio $\bar f$; falta calcular el detalle y sumarlo.`]] };
  } },
  { id: 'g-pm', u: 4, name: 'Un paso de Perona–Malik', make() {
      const c0 = ri(30, 60), k = pick([10, 15, 20]);
      const d = [ri(-6, 6), ri(-6, 6), ri(-6, 6), pick([1, -1]) * ri(20, 40)];
      const nb = ['arriba', 'abajo', 'izquierda', 'derecha']; const vals = d.map(x => c0 + x);
      const gs = d.map(x => g1(Math.abs(x), k)), prod = d.map((x, i) => x * gs[i]), S = sum(prod), u1 = c0 + 0.25 * S;
      const lin = c0 + 0.25 * sum(d);
      return { q: R`Perona–Malik con $g(s)=1/[1+(s/\kappa)^2]$, $\kappa=${k}$, $\Delta t=0{,}25$. Centro $u=${c0}$; vecinos: ${nb.map((n, i) => `${n} $${vals[i]}$`).join(', ')}. ¿Valor del centro tras una iteración? (2 decimales)`,
        a: u1, tol: 0.03, dec: 2,
        steps: [R`**Idea.** Cada vecino "le pasa" intensidad al centro en proporción a la diferencia, pero frenado por $g$: si la diferencia es grande (un borde), $g$ es chico y casi no pasa nada.`,
          R`**Diferencias** $\nabla_pu=u_p-u$: ${nb.map((n, i) => `${n} $${vals[i]}-${c0}=${d[i]}$`).join('; ')}.`,
          R`**Conductancia** de cada una, $g(s)=\dfrac1{1+(s/${k})^2}$ con $s=|\nabla_pu|$: ${d.map((x, i) => `$g(${Math.abs(x)})=${N(gs[i], 3)}$`).join(', ')}.`,
          R`**Flujos** $g\cdot\nabla_pu$: ${prod.map((x, i) => R`$${N(gs[i], 3)}\cdot${par(d[i])}=${N(x, 2)}$`).join(', ')}. Suma $=${N(S, 2)}$.`,
          R`**Actualiza.** $u^{1}=u+\Delta t\sum_p g\,\nabla_pu=${c0}+0{,}25\cdot${S < 0 ? `(${N(S, 2)})` : N(S, 2)}=${N(u1, 2)}$.`,
          R`**Compara con difusión lineal** ($g\equiv1$): $${c0}+0{,}25\cdot${par(sum(d))}=${N(lin, 2)}$. El vecino del otro lado del borde (diferencia ${d[3]}) habría pesado mucho más.`],
        h: 'Calcula los 4 gradientes, su g y suma los productos.', help: R`$u^{n+1}=u^n+\Delta t\sum_{N_4}g(|\nabla_pu|)\nabla_pu$`, s: [['p1', 8], ['0401', 18]],
        miss: [[lin, R`Ese es el resultado de difusión **lineal** ($g=1$): te faltó multiplicar cada diferencia por su $g$.`],
          [c0 + S, R`Te faltó multiplicar la suma por $\Delta t=0{,}25$.`],
          [c0 + 0.25 * sum(d.map((x, i) => Math.abs(x) * gs[i])), R`Usaste las diferencias en valor absoluto: en el flujo van **con signo** ($u_p-u$); el valor absoluto sólo entra en $g$.`]] };
  } },
  { id: 'g-sigma', u: 4, name: 'Difusión lineal y gaussiano equivalente', make() {
      const dt = pick([0.1, 0.2, 0.25]), n = pick([8, 10, 16, 20, 40, 50]); const t = n * dt, s = Math.sqrt(2 * t);
      return { q: R`Difusión lineal con $D=1$, $\Delta t=${N(dt, 2)}$ y $${n}$ iteraciones. ¿A qué $\sigma$ (píxeles) de un kernel gaussiano equivale? (2 decimales)`,
        a: s, tol: 0.011, dec: 2,
        steps: [R`**Idea.** Difundir durante un tiempo $t$ da lo mismo que convolucionar con un gaussiano de $\sigma=\sqrt{2Dt}$.`,
          R`**Tiempo total.** $t=n\,\Delta t=${n}\cdot${N(dt, 2)}=${N(t, 2)}$.`,
          R`**Gaussiano equivalente.** $\sigma=\sqrt{2Dt}=\sqrt{2\cdot1\cdot${N(t, 2)}}=\sqrt{${N(2 * t, 2)}}=${N(s, 3)}$ píxeles.`,
          R`**Estabilidad.** En 2D el esquema explícito exige $\Delta t\le0{,}25$; aquí $\Delta t=${N(dt, 2)}$, así que es estable.`],
        h: 'Primero el tiempo total.', help: R`$\sigma=\sqrt{2Dt},\ t=n\Delta t$`, s: [['0401', 6], ['p1', 9]],
        miss: [[Math.sqrt(t), R`Te faltó el 2: $\sigma=\sqrt{2Dt}$.`], [2 * t, R`Te faltó la raíz cuadrada: $\sigma=\sqrt{2Dt}$.`], [Math.sqrt(2 * n), R`Usaste el número de iteraciones como tiempo: $t=n\,\Delta t$.`]] };
  } },
  { id: 'g-glpf', u: 5, name: 'Gaussiano: frecuencia y espacio', make() {
      const M = pick([128, 256, 512]), D0 = pick([10, 16, 20, 25, 32, 40]); const s = M / (2 * Math.PI * D0);
      return { q: R`Imagen de $${M}\times${M}$ filtrada con un pasa bajos gaussiano de $D_0=${D0}$. ¿Qué $\sigma$ (píxeles) tiene el kernel espacial equivalente? (2 decimales)`,
        a: s, tol: 0.011, dec: 2,
        steps: [R`**Idea.** La transformada de un gaussiano es otro gaussiano, con ancho **inverso**: angosto en frecuencia significa ancho en el espacio.`,
          R`**Fórmula.** $\sigma=\dfrac{M}{2\pi D_0}$.`,
          R`**Reemplaza.** $2\pi\cdot${D0}=${N(2 * Math.PI * D0, 2)}$, entonces $\sigma=\dfrac{${M}}{${N(2 * Math.PI * D0, 2)}}=${N(s, 3)}$ píxeles.`,
          R`**Qué significa.** Si se duplica $D_0$ (se deja pasar más frecuencia), $\sigma$ se reduce a la mitad: se suaviza menos.`],
        h: 'Relación inversa entre D₀ y σ.', help: R`$\sigma=M/(2\pi D_0)$`, s: [['g2', 3]], err: 'Confundir la relación entre D0 y σ',
        miss: [[2 * Math.PI * D0 / M, R`Invertiste la fracción: $\sigma=M/(2\pi D_0)$.`], [M / D0, R`Te faltó el $2\pi$ del denominador.`], [D0 / (2 * Math.PI), R`Faltó el tamaño de la imagen $M$: $\sigma=M/(2\pi D_0)$.`]] };
  } },
  { id: 'g-filtroD', u: 5, name: 'Valor de un filtro en una frecuencia', make() {
      const D0 = pick([10, 20, 30]), D = pick([D0 / 2, D0, 2 * D0]), fam = pick(['bw', 'g']); const n = pick([1, 2]);
      const ratio = D / D0;
      const v = fam === 'bw' ? 1 / (1 + ratio ** (2 * n)) : Math.exp(-(D * D) / (2 * D0 * D0));
      const steps = fam === 'bw'
        ? [R`**Idea.** El filtro dice qué fracción de cada frecuencia se conserva: 1 = pasa entera, 0 = se elimina.`,
          R`**Razón.** $D/D_0=${D}/${D0}=${N(ratio, 2)}$.`,
          R`**Potencia.** $(D/D_0)^{2n}=${N(ratio, 2)}^{${2 * n}}=${N(ratio ** (2 * n), 4)}$.`,
          R`**Valor.** $H=\dfrac{1}{1+${N(ratio ** (2 * n), 4)}}=${N(v, 3)}$.`,
          R`**Ojo.** En $D=D_0$ el Butterworth vale $1/2$ para cualquier orden.`]
        : [R`**Idea.** El filtro dice qué fracción de cada frecuencia se conserva: 1 = pasa entera, 0 = se elimina.`,
          R`**Exponente.** $\dfrac{D^2}{2D_0^2}=\dfrac{${D * D}}{2\cdot${D0 * D0}}=${N((D * D) / (2 * D0 * D0), 3)}$.`,
          R`**Valor.** $H=e^{-${N((D * D) / (2 * D0 * D0), 3)}}=${N(v, 3)}$.`,
          R`**Ojo.** En $D=D_0$ el gaussiano vale $e^{-1/2}=0{,}607$, no $1/2$.`];
      const miss = fam === 'bw' ? [[1 / (1 + ratio ** n), R`Usaste el exponente $n$: en el Butterworth es $2n$.`], [ratio ** (2 * n) / (1 + ratio ** (2 * n)), R`Ese es el pasa **altos** ($1-H$).`]]
        : [[Math.exp(-(D * D) / (D0 * D0)), R`Te faltó el 2 del denominador: $e^{-D^2/2D_0^2}$.`], [Math.exp(-D / (2 * D0)), R`Te faltó elevar al cuadrado: $D^2$ y $D_0^2$.`], [1 - v, R`Ese es el pasa **altos** ($1-H$).`]];
      return { q: fam === 'bw' ? R`Pasa bajos Butterworth de orden $n=${n}$ con $D_0=${D0}$. ¿Cuánto vale $H$ en $D=${D}$? (3 decimales)` : R`Pasa bajos gaussiano con $D_0=${D0}$. ¿Cuánto vale $H$ en $D=${D}$? (3 decimales)`,
        a: v, tol: 0.003, dec: 3, steps,
        h: 'Usa r = D/D₀.', help: fam === 'bw' ? R`$H=1/[1+(D/D_0)^{2n}]$` : R`$H=e^{-D^2/2D_0^2}$`, s: [['g2', 8], ['05', 33]], miss };
  } },
  { id: 'g-relleno', u: 5, name: 'Relleno para filtrar con FFT', make() {
      const A = pick([128, 256, 300, 512]), C = pick([5, 7, 9, 15, 21, 31]);
      return { q: R`Imagen de $${A}\times${A}$ y kernel de $${C}\times${C}$. ¿Tamaño mínimo $P$ (por lado) para que el filtrado por FFT coincida con la convolución lineal?`,
        a: A + C - 1, tol: 0, dec: 0,
        steps: [R`**Idea.** La DFT supone que la imagen se repite periódicamente; sin relleno, lo que el kernel saca por un borde entra por el opuesto (convolución **circular**).`,
          R`**Regla.** La convolución lineal de largos $A$ y $C$ mide $A+C-1$; hay que rellenar con ceros hasta ese tamaño: $P\ge A+C-1$.`,
          R`**Reemplaza.** $P\ge${A}+${C}-1=${A + C - 1}$.`],
        h: 'Regla del soporte.', help: R`$P\ge A+C-1$`, s: [['g2', 7]], err: 'Olvidar el −1 en el relleno',
        miss: [[A + C, R`Te sobró 1: el mínimo es $A+C-1$.`], [2 * A, R`$2A$ también evita el error, pero no es el **mínimo**: basta $A+C-1$.`], [A, R`Sin relleno la DFT hace convolución circular y mezcla bordes opuestos.`]] };
  } },
  { id: 'g-dft4', u: 5, name: 'DFT de 4 muestras', make() {
      const f = [ri(0, 6), ri(0, 6), ri(0, 6), ri(0, 6)]; const which = pick([0, 2]);
      const v = which === 0 ? sum(f) : f[0] - f[1] + f[2] - f[3];
      const steps = which === 0
        ? [R`**Idea.** En $u=0$ todas las exponenciales valen $e^0=1$: la DFT sólo suma las muestras.`,
          R`**Suma.** $F(0)=${f.join('+')}=${v}$.`,
          R`**Qué significa.** Es $M$ veces el promedio ($4\cdot${N(v / 4, 2)}$): la componente continua, el brillo medio.`]
        : [R`**Idea.** En $u=2$ la exponencial es $e^{-j2\pi\cdot2x/4}=e^{-j\pi x}=(-1)^x$: vale $+1,-1,+1,-1$.`,
          R`**Alterna signos.** $F(2)=${f[0]}\cdot1+${f[1]}\cdot(-1)+${f[2]}\cdot1+${f[3]}\cdot(-1)$.`,
          R`**Resultado.** $F(2)=${f[0]}-${f[1]}+${f[2]}-${f[3]}=${v}$.`,
          R`**Qué significa.** Es la frecuencia más alta que se puede representar (Nyquist): mide cuánto alternan los valores vecinos.`];
      return { q: R`Con $M=4$ y $F(u)=\sum_x f(x)e^{-j2\pi ux/4}$, calcula $F(${which})$ para $f=[${f.join(',')}]$.`,
        a: v, tol: 0, dec: 0, steps,
        h: which === 0 ? 'u = 0: todas las exponenciales valen 1.' : 'u = 2: las exponenciales alternan +1 y −1.', help: R`$e^{-j2\pi ux/4}=(-j)^{ux}$`, s: [['g2', 6]],
        miss: which === 0 ? [[sum(f) / 4, R`Dividiste por $M$: en esta definición de la DFT, $F(0)$ es la **suma**, no el promedio.`]] : [[sum(f), R`Sumaste sin alternar signos: en $u=2$ la exponencial vale $(-1)^x$.`], [-v, R`Invertiste los signos: $x=0$ va con $+1$.`]] };
  } },
  { id: 'g-otsu', u: 6, name: 'Varianza entre clases de Otsu', make() {
      let h; do { h = [ri(0, 6), ri(2, 9), ri(1, 7), ri(0, 3), ri(0, 3), ri(1, 7), ri(2, 9), ri(0, 6)]; } while (sum(h) < 20);
      const Ntot = sum(h), t = ri(2, 5);
      const c1 = h.slice(0, t + 1), c2 = h.slice(t + 1), n1 = sum(c1), n2 = sum(c2);
      const s1 = sum(c1.map((x, i) => i * x)), s2 = sum(c2.map((x, i) => (i + t + 1) * x));
      const w1 = n1 / Ntot, w2 = n2 / Ntot, m1 = s1 / n1, m2 = s2 / n2, sb = w1 * w2 * (m1 - m2) ** 2;
      const t0 = t - 1, a1 = sum(h.slice(0, t0 + 1)), a2 = Ntot - a1;
      const b1 = sum(h.slice(0, t0 + 1).map((x, i) => i * x)) / a1, b2 = sum(h.slice(t0 + 1).map((x, i) => (i + t0 + 1) * x)) / a2;
      const sbOff = (a1 / Ntot) * (a2 / Ntot) * (b1 - b2) ** 2;
      return { q: R`Histograma de 8 niveles $n=(${h.join(',\ ')})$, $N=${Ntot}$. Para el umbral $t=${t}$ (clase 1: niveles $0..${t}$), calcula $\sigma_B^2(t)$. (2 decimales)`,
        a: sb, tol: 0.02, dec: 2,
        steps: [R`**Idea.** Otsu mide qué tan separadas quedan las dos clases que crea el umbral: $\sigma_B^2=\omega_1\omega_2(\mu_1-\mu_2)^2$, donde $\omega$ es la fracción de píxeles de cada clase y $\mu$ su nivel medio.`,
          R`**Arma las clases.** La $n_i$ de cada nivel $i=0,\dots,7$ es su número de píxeles. Clase 1: niveles $0..${t}$ con $${plus(c1)}=${n1}$ píxeles. Clase 2: niveles $${t + 1}..7$ con $${plus(c2)}=${n2}$ píxeles.`,
          R`**Pesos.** $\omega_1=\dfrac{${n1}}{${Ntot}}=${N(w1, 3)}$ y $\omega_2=\dfrac{${n2}}{${Ntot}}=${N(w2, 3)}$ (suman 1).`,
          R`**Media de la clase 1** (cada nivel por su número de píxeles, dividido por los píxeles de la clase): $\mu_1=\dfrac{${c1.map((x, i) => R`${i}\cdot${x}`).join('+')}}{${n1}}=\dfrac{${s1}}{${n1}}=${N(m1, 3)}$.`,
          R`**Media de la clase 2.** $\mu_2=\dfrac{${c2.map((x, i) => R`${i + t + 1}\cdot${x}`).join('+')}}{${n2}}=\dfrac{${s2}}{${n2}}=${N(m2, 3)}$.`,
          R`**Diferencia al cuadrado.** $(\mu_1-\mu_2)^2=(${N(m1, 3)}-${N(m2, 3)})^2=(${N(m1 - m2, 3)})^2=${N((m1 - m2) ** 2, 3)}$.`,
          R`**Varianza entre clases.** $\sigma_B^2=${N(w1, 3)}\cdot${N(w2, 3)}\cdot${N((m1 - m2) ** 2, 3)}=${N(w1 * w2, 4)}\cdot${N((m1 - m2) ** 2, 3)}=${N(sb, 3)}$.`,
          R`**Qué significa.** Otsu repite esta cuenta para cada $t$ posible y elige el $t$ con el $\sigma_B^2$ más grande: el que mejor separa las dos clases.`],
        h: 'Calcula pesos y medias de cada clase con el histograma normalizado.', help: R`$\sigma_B^2=\omega_1\omega_2(\mu_1-\mu_2)^2$`, s: [['06a', 40]],
        miss: [[w1 * w2 * Math.abs(m1 - m2), R`Te faltó elevar al cuadrado la diferencia de medias.`],
          [n1 * n2 * (m1 - m2) ** 2, R`Usaste el número de píxeles ($${n1}$ y $${n2}$) en vez de las fracciones $\omega=n/N$.`],
          [w1 * w2 * ((s1 - s2) / Ntot) ** 2, R`Dividiste las sumas por el total $N$: cada media se divide por los píxeles **de su clase**.`],
          [sbOff, R`Parece que pusiste el nivel $t=${t}$ en la clase 2: la clase 1 incluye los niveles $0..${t}$.`],
          [(m1 - m2) ** 2, R`Ese es sólo $(\mu_1-\mu_2)^2$: falta multiplicar por $\omega_1\omega_2$.`]] };
  } },
  { id: 'g-iterativo', u: 6, name: 'Umbral iterativo (una iteración)', make() {
      const nlo = ri(3, 5), lo = Array.from({ length: nlo }, () => ri(10, 60)), hi = Array.from({ length: 8 - nlo }, () => ri(120, 220)); const v = lo.concat(hi).sort((a, b) => a - b);
      const S = sum(v), T0 = S / v.length; const G1 = v.filter(x => x > T0), G2 = v.filter(x => x <= T0);
      const mu1 = sum(G1) / G1.length, mu2 = sum(G2) / G2.length, T1 = (mu1 + mu2) / 2;
      const med = (v[3] + v[4]) / 2, mid = (v[0] + v[7]) / 2;
      return { q: R`Valores de píxeles: $${v.join(',\ ')}$. Parte con $T_0$ = la media y haz una iteración del algoritmo iterativo. ¿Cuánto vale $T_1$? (1 decimal)`,
        a: T1, tol: 0.06, dec: 1,
        steps: [R`**Idea.** El algoritmo separa los píxeles en dos grupos con el umbral actual y pone el nuevo umbral justo a la mitad entre las medias de los dos grupos.`,
          R`**Umbral inicial: la media de todos.** $T_0=\dfrac{${v.join('+')}}{8}=\dfrac{${S}}{8}=${N(T0, 2)}$.`,
          R`**Separa.** $G_1$ (mayores que $${N(T0, 2)}$): $\{${G1.join(',\ ')}\}$. $G_2$ (menores o iguales): $\{${G2.join(',\ ')}\}$.`,
          R`**Media de $G_1$.** $\mu_1=\dfrac{${G1.join('+')}}{${G1.length}}=\dfrac{${sum(G1)}}{${G1.length}}=${N(mu1, 2)}$.`,
          R`**Media de $G_2$.** $\mu_2=\dfrac{${G2.join('+')}}{${G2.length}}=\dfrac{${sum(G2)}}{${G2.length}}=${N(mu2, 2)}$.`,
          R`**Nuevo umbral.** $T_1=\tfrac12(\mu_1+\mu_2)=\tfrac12(${N(mu1, 2)}+${N(mu2, 2)})=${N(T1, 2)}\approx${N(T1, 1)}$.`,
          Math.abs(T1 - T0) < 0.05 ? R`**Qué significa.** $T_1$ salió igual a $T_0$ (los grupos tienen igual tamaño): el algoritmo ya convergió.` : R`**Qué significa.** El umbral se movió de $${N(T0, 2)}$ a $${N(T1, 2)}$ porque los grupos tienen distinto tamaño; se repite hasta que deje de cambiar.`],
        h: 'Separa en dos grupos con T₀ y promedia sus medias.', help: R`$T=\tfrac12(\mu_1+\mu_2)$`, s: [['06a', 35]],
        miss: [[med, R`Parece que usaste la **mediana** (el promedio de los dos valores centrales, ${P(med, 1)}). El algoritmo parte de la **media** de todos los valores.`],
          [mid, R`Promediaste el mínimo y el máximo: hay que promediar las **medias** de los dos grupos.`],
          [S / 9, R`Dividiste por 9: son 8 valores.`],
          ...(Math.abs(T1 - T0) > 0.1 ? [[T0, R`Ese es $T_0$, la media de todos: falta la iteración (separar en grupos y promediar sus medias).`]] : [])] };
  } },
  { id: 'g-fcm', u: 7, name: 'Pertenencia de fuzzy c-means', make() {
      const d1 = pick([1, 2, 3, 4]), d2 = pick([1, 2, 3, 4, 6]), m = pick([2, 2, 3]);
      const e = 2 / (m - 1), rr = (d1 / d2) ** e, u1 = 1 / (1 + rr);
      return { q: R`Fuzzy c-means con $C=2$ y $m=${m}$. Un dato está a distancia $d_1=${d1}$ del centro 1 y $d_2=${d2}$ del centro 2. ¿Cuánto vale $u_1$? (3 decimales)`,
        a: u1, tol: 0.002, dec: 3,
        steps: [R`**Idea.** La pertenencia a una clase es mayor cuanto **más cerca** está el dato de su centro, comparado con los otros centros.`,
          R`**Fórmula.** $u_1=\dfrac{1}{\sum_k (d_1/d_k)^{2/(m-1)}}=\dfrac{1}{(d_1/d_1)^{e}+(d_1/d_2)^{e}}$, con $e=\dfrac{2}{m-1}$.`,
          R`**Exponente.** $e=\dfrac{2}{${m}-1}=${N(e, 1)}$.`,
          R`**Términos.** $(d_1/d_1)^{e}=1$ y $(d_1/d_2)^{e}=(${d1}/${d2})^{${N(e, 1)}}=${N(rr, 3)}$.`,
          R`**Pertenencia.** $u_1=\dfrac{1}{1+${N(rr, 3)}}=${N(u1, 3)}$; y $u_2=1-u_1=${N(1 - u1, 3)}$.`,
          d1 < d2 ? R`**Qué significa.** El dato está más cerca del centro 1, así que pertenece más a la clase 1 ($u_1>0{,}5$).` : d1 > d2 ? R`**Qué significa.** El dato está más cerca del centro 2, así que pertenece menos a la clase 1 ($u_1<0{,}5$).` : R`**Qué significa.** Está a igual distancia: pertenece por igual a ambas clases.`],
        h: 'Las pertenencias sólo dependen de la razón de distancias.', help: R`$u_{ij}=1/\sum_k(d_{ij}/d_{kj})^{2/(m-1)}$`, s: [['06b', 16], ['g2', 4]], err: 'Invertir las pertenencias en FCM',
        ...(d1 !== d2 ? { miss: [[1 - u1, R`Invertiste las pertenencias: ese valor es $u_2$. Está más cerca del centro ${d1 < d2 ? 1 : 2}.`],
          [1 / (1 + (d1 / d2) ** (2 / m)), R`Usaste $2/m$ como exponente: es $2/(m-1)$.`], [d2 / (d1 + d2), R`Repartiste en proporción a la distancia, sin el exponente: usa $(d_1/d_k)^{2/(m-1)}$.`]] } : {}) };
  } },
  { id: 'g-gmm', u: 7, name: 'Frontera de una mezcla gaussiana', make() {
      const m1 = pick([40, 50, 60]), m2 = m1 + pick([30, 40, 50]), s = pick([8, 10, 12]), w1 = pick([0.5, 0.7, 0.8, 0.9]);
      const mid = (m1 + m2) / 2, ln = Math.log(w1 / (1 - w1)), corr = s * s * ln / (m2 - m1), x = mid + corr;
      return { q: R`Dos clases gaussianas con igual $\sigma=${s}$: $\mu_1=${m1}$, $\mu_2=${m2}$, $w_1=${N(w1, 1)}$, $w_2=${N(1 - w1, 1)}$. ¿Dónde queda la frontera $x^*$? (2 decimales)`,
        a: x, tol: 0.02, dec: 2,
        steps: [R`**Idea.** La frontera es la intensidad donde las dos clases son igual de probables: $w_1\,\mathcal N(x;\mu_1,\sigma)=w_2\,\mathcal N(x;\mu_2,\sigma)$. Con igual $\sigma$, eso da el punto medio más una corrección por los pesos.`,
          R`**Fórmula.** $x^*=\dfrac{\mu_1+\mu_2}{2}+\dfrac{\sigma^2\ln(w_1/w_2)}{\mu_2-\mu_1}$.`,
          R`**Punto medio.** $\dfrac{${m1}+${m2}}{2}=${N(mid, 1)}$.`,
          R`**Logaritmo de los pesos.** $\ln\dfrac{${N(w1, 1)}}{${N(1 - w1, 1)}}=${N(ln, 4)}$.`,
          R`**Corrección.** $\dfrac{${s}^2\cdot${N(ln, 4)}}{${m2}-${m1}}=\dfrac{${s * s}\cdot${N(ln, 4)}}{${m2 - m1}}=${N(corr, 2)}$.`,
          R`**Frontera.** $x^*=${N(mid, 1)}+${N(corr, 2)}=${N(x, 2)}$.`,
          w1 > 0.5 ? R`**Qué significa.** La clase 1 es más abundante, así que la frontera se corre hacia la clase 2 (la minoritaria): un píxel dudoso se asigna a la clase grande.` : R`**Qué significa.** Con pesos iguales, la frontera es el punto medio, igual que en k-means.`],
        h: 'Punto medio más una corrección por los pesos.', help: R`$x^*=\frac{\mu_1+\mu_2}2+\frac{\sigma^2\ln(w_1/w_2)}{\mu_2-\mu_1}$`, s: [['g2', 4]],
        ...(w1 !== 0.5 ? { miss: [[mid, R`Ese es el punto medio (la frontera de k-means): falta la corrección por los pesos.`], [mid - corr, R`Error de signo: la frontera se corre **hacia la clase minoritaria**.`], [mid + s * ln / (m2 - m1), R`Usaste $\sigma$ en vez de $\sigma^2$ en la corrección.`]] } : {}) };
  } },
  { id: 'g-dice', u: 7, name: 'Dice y Jaccard', make() {
      const R0 = ri(40, 200), I = ri(Math.round(R0 * 0.4), R0), S0 = I + ri(0, 120); const which = pick(['d', 'j']);
      const D = 2 * I / (S0 + R0), J = I / (S0 + R0 - I);
      return { q: R`Segmentación con $|S|=${S0}$ vóxeles, referencia $|R|=${R0}$ y $|S\cap R|=${I}$. Calcula el ${which === 'd' ? 'Dice' : 'Jaccard'}. (3 decimales)`,
        a: which === 'd' ? D : J, tol: 0.002, dec: 3,
        steps: [R`**Idea.** Ambos miden cuánto se superponen la segmentación $S$ y la referencia $R$: 1 = idénticas, 0 = no se tocan.`,
          which === 'd' ? R`**Dice.** $D=\dfrac{2|S\cap R|}{|S|+|R|}=\dfrac{2\cdot${I}}{${S0}+${R0}}=\dfrac{${2 * I}}{${S0 + R0}}=${N(D, 3)}$.`
            : R`**Unión.** $|S\cup R|=|S|+|R|-|S\cap R|=${S0}+${R0}-${I}=${S0 + R0 - I}$ (se resta la intersección para no contarla dos veces).`,
          which === 'd' ? R`**Jaccard** (para comparar): $J=\dfrac{|S\cap R|}{|S\cup R|}=\dfrac{${I}}{${S0 + R0 - I}}=${N(J, 3)}$; también $J=D/(2-D)$.`
            : R`**Jaccard.** $J=\dfrac{|S\cap R|}{|S\cup R|}=\dfrac{${I}}{${S0 + R0 - I}}=${N(J, 3)}$. (Dice sería $${N(D, 3)}$; siempre $J\le D$.)`,
          R`**Otras medidas.** Sensibilidad $=\dfrac{|S\cap R|}{|R|}=${N(I / R0, 3)}$ y VPP $=\dfrac{|S\cap R|}{|S|}=${N(I / S0, 3)}$.`],
        h: '|S ∪ R| = |S| + |R| − |S ∩ R|.', help: R`$D=\frac{2|S\cap R|}{|S|+|R|},\ J=\frac{|S\cap R|}{|S\cup R|}$`, s: [['06b', 54]],
        miss: which === 'd' ? [[J, R`Calculaste el **Jaccard**; se pedía el Dice.`], [I / (S0 + R0), R`Te faltó el 2 del numerador del Dice.`]]
          : [[D, R`Calculaste el **Dice**; se pedía el Jaccard.`], [I / (S0 + R0), R`El denominador del Jaccard es la **unión**: hay que restar la intersección.`]] };
  } },
  { id: 'g-bilineal', u: 9, name: 'Interpolación bilineal', make() {
      const I = [ri(0, 9) * 10, ri(0, 9) * 10, ri(0, 9) * 10, ri(0, 9) * 10]; const a = pick([0.2, 0.3, 0.5, 0.7]), b = pick([0.4, 0.6, 0.8]);
      const top = (1 - a) * I[0] + a * I[1], bot = (1 - a) * I[2] + a * I[3], J = (1 - b) * top + b * bot;
      const swap = (1 - b) * (1 - a) * I[0] + b * (1 - a) * I[1] + (1 - b) * a * I[2] + a * b * I[3];
      const near = I[(b >= 0.5 ? 2 : 0) + (a >= 0.5 ? 1 : 0)];
      return { q: R`El origen cae entre $I_1=${I[0]}$ (arriba izq.), $I_2=${I[1]}$ (arriba der.), $I_3=${I[2]}$ (abajo izq.) e $I_4=${I[3]}$ (abajo der.), con $a=${N(a, 1)}$ (horizontal) y $b=${N(b, 1)}$ (vertical). Valor bilineal $J$ (2 decimales):`,
        a: J, tol: 0.011, dec: 2,
        steps: [R`**Idea.** Se interpola en línea recta dos veces: primero en horizontal (en cada fila) y después en vertical entre las dos filas. Cada vecino pesa más cuanto más cerca está.`,
          R`**Fila de arriba** (a una fracción $a=${N(a, 1)}$ desde la izquierda): $(1-a)I_1+aI_2=${N(1 - a, 1)}\cdot${I[0]}+${N(a, 1)}\cdot${I[1]}=${N(top, 2)}$.`,
          R`**Fila de abajo.** $(1-a)I_3+aI_4=${N(1 - a, 1)}\cdot${I[2]}+${N(a, 1)}\cdot${I[3]}=${N(bot, 2)}$.`,
          R`**Entre filas** (fracción $b=${N(b, 1)}$ hacia abajo): $J=(1-b)\cdot${N(top, 2)}+b\cdot${N(bot, 2)}=${N(1 - b, 1)}\cdot${N(top, 2)}+${N(b, 1)}\cdot${N(bot, 2)}=${N(J, 2)}$.`,
          R`**Comprobación.** Es lo mismo que $J=(1-a)(1-b)I_1+a(1-b)I_2+(1-a)bI_3+abI_4$, con pesos $${N((1 - a) * (1 - b), 2)}$, $${N(a * (1 - b), 2)}$, $${N((1 - a) * b, 2)}$ y $${N(a * b, 2)}$ que suman 1.`],
        h: 'Cada peso es un factor horizontal por uno vertical.', help: R`$J=(1-a)(1-b)I_1+a(1-b)I_2+(1-a)bI_3+abI_4$`, s: [['06t', 7], ['06t', 11]],
        miss: [[swap, R`Intercambiaste $a$ y $b$: $a$ es el desplazamiento horizontal (entre izquierda y derecha) y $b$ el vertical.`],
          [sum(I) / 4, R`Promediaste los 4 vecinos por igual: cada uno pesa según su cercanía.`], [near, R`Ese es el valor del vecino más cercano; la bilineal mezcla los 4.`]] };
  } },
  { id: 'g-mlp', u: 10, name: 'Parámetros de una red densa', make() {
      const D = pick([4, 12, 16, 33, 64]), H1 = pick([16, 32, 64]), H2 = pick([0, 32, 64]), K = pick([1, 2, 4]);
      const layers = H2 ? [D, H1, H2, K] : [D, H1, K]; let P = 0, W = 0; const st = [];
      for (let i = 0; i < layers.length - 1; i++) { const n = layers[i], m = layers[i + 1], p = n * m + m; P += p; W += n * m;
        st.push(R`**Capa ${i + 1}** ($${n}\to${m}$): $${n}\cdot${m}$ pesos $+\ ${m}$ sesgos $=${n * m}+${m}=${p}$.`); }
      return { q: R`Red feedforward $${layers.join('\\to ')}$ (pesos y sesgos en cada capa). ¿Cuántos parámetros entrenables tiene?`,
        a: P, tol: 0, dec: 0,
        steps: [R`**Idea.** En una capa densa cada neurona de salida tiene un peso por cada entrada y además un sesgo: una capa de $n$ a $m$ tiene $nm+m$ parámetros.`].concat(st, [R`**Total.** $${P}$ parámetros (${W} pesos y ${P - W} sesgos).`]),
        h: 'No olvides los sesgos.', help: R`$mn+m$ por capa`, s: [['09', 23]], err: 'Olvidar los sesgos al contar parámetros',
        miss: [[W, R`Contaste sólo los pesos: cada neurona tiene además un **sesgo** (+${P - W}).`], [P - K, R`Olvidaste los sesgos de la capa de salida.`]] };
  } },
  { id: 'g-bayes', u: 10, name: 'Corrección por probabilidades a priori', make() {
      const pb = pick([0.6, 0.7, 0.8, 0.9]), pi = pick([0.02, 0.05, 0.1, 0.25]);
      const num = pb * pi, oth = (1 - pb) * (1 - pi), den = num + oth, v = num / den;
      return { q: R`Una red entrenada con clases balanceadas da $p_b(\text{lesión}|x)=${N(pb, 2)}$. La proporción real de lesión es $\pi=${N(pi, 2)}$. ¿Probabilidad corregida? (3 decimales)`,
        a: v, tol: 0.002, dec: 3,
        steps: [R`**Idea.** La red se entrenó como si lesión y sano fueran igual de frecuentes (50/50). Para la realidad se multiplica cada probabilidad por la proporción real de su clase y se vuelve a normalizar (regla de Bayes).`,
          R`**Lesión.** $p_b\cdot\pi=${N(pb, 2)}\cdot${N(pi, 2)}=${N(num, 4)}$.`,
          R`**Sano.** $(1-p_b)(1-\pi)=${N(1 - pb, 2)}\cdot${N(1 - pi, 2)}=${N(oth, 4)}$.`,
          R`**Normaliza** (que sumen 1): $p=\dfrac{${N(num, 4)}}{${N(num, 4)}+${N(oth, 4)}}=\dfrac{${N(num, 4)}}{${N(den, 4)}}=${N(v, 3)}$.`,
          v < 0.5 ? R`**Qué significa.** Baja de $${N(pb, 2)}$ a $${N(v, 3)}$: ahora el vóxel se clasifica como sano. Sin esta corrección, la red sobresegmenta.` : R`**Qué significa.** Baja de $${N(pb, 2)}$ a $${N(v, 3)}$, pero sigue sobre 0,5: el vóxel sigue siendo lesión.`],
        h: 'Multiplica por la proporción real de cada clase y renormaliza.', help: R`$p(k|x)\propto p_b(k|x)\pi_k$`, s: [['09', 33]],
        miss: [[num, R`Te faltó normalizar: divide por la suma de ambos productos (lesión y sano).`], [pb, R`Ese es el valor sin corregir: hay que multiplicar por las proporciones reales.`], [pb * pi / (pb * pi + (1 - pb)), R`En el término de sano falta multiplicar por $1-\pi$.`]] };
  } },
  { id: 'g-convp', u: 11, name: 'Parámetros de una capa convolucional', make() {
      const ci = pick([1, 3, 4, 16, 32]), co = pick([8, 16, 32, 64]), k = pick([3, 5]), b = pick([true, false]);
      const per = ci * k * k, P = co * (per + (b ? 1 : 0));
      return { q: R`Capa convolucional con $C_{in}=${ci}$, $C_{out}=${co}$, kernel $${k}\times${k}$, ${b ? 'con' : 'sin'} sesgo. ¿Cuántos parámetros tiene?`,
        a: P, tol: 0, dec: 0,
        steps: [R`**Idea.** Cada filtro de salida mira **todos** los canales de entrada: tiene un kernel de $${k}\times${k}$ por cada canal de entrada${b ? ', más un sesgo' : ''}.`,
          R`**Pesos de un filtro.** $C_{in}\cdot k^2=${ci}\cdot${k * k}=${per}$${b ? R`; con el sesgo, $${per}+1=${per + 1}$` : ''}.`,
          R`**Todos los filtros.** $C_{out}\cdot${b ? per + 1 : per}=${co}\cdot${b ? per + 1 : per}=${P}$.`,
          b ? R`**Ojo.** No depende del tamaño de la imagen: los mismos pesos se usan en todas las posiciones.` : R`**Ojo.** Sin sesgo es típico cuando después viene una normalización por lotes.`],
        h: 'Un kernel por canal de salida, con una rebanada por canal de entrada.', help: R`$C_{out}(C_{in}k^2+1)$`, s: [['10', 13]], err: 'Olvidar los sesgos al contar parámetros',
        miss: [[b ? co * per : co * (per + 1), b ? R`Te faltaron los sesgos: uno por filtro (+${co}).` : R`La capa es **sin** sesgo: no se suman los ${co} sesgos.`],
          [co * (k * k + (b ? 1 : 0)), R`Olvidaste multiplicar por $C_{in}$: cada filtro tiene un kernel por canal de entrada.`]] };
  } },
  { id: 'g-convout', u: 11, name: 'Tamaño de salida de una convolución', make() {
      const n = pick([28, 32, 33, 64, 65, 128]), k = pick([3, 5, 7]), p = pick([0, 1, 2]), s = pick([1, 2]);
      const num = n + 2 * p - k, o = Math.floor(num / s) + 1;
      return { q: R`Entrada $${n}\times${n}$, kernel $${k}\times${k}$, relleno $P=${p}$, paso $S=${s}$. ¿Tamaño de salida por lado?`,
        a: o, tol: 0, dec: 0,
        steps: [R`**Idea.** Se cuenta cuántas posiciones caben para el kernel: el ancho disponible (con relleno) menos el kernel, dividido por el paso, más la primera posición.`,
          R`**Ancho disponible menos el kernel.** $N+2P-k=${n}+2\cdot${p}-${k}=${num}$.`,
          R`**Divide por el paso y toma la parte entera.** $\lfloor ${num}/${s}\rfloor=${Math.floor(num / s)}$.`,
          R`**Suma 1** (la primera posición): $N'=${Math.floor(num / s)}+1=${o}$.`],
        h: 'Usa la función piso.', help: R`$N'=\lfloor(N+2P-k)/S\rfloor+1$`, s: [['10', 14]],
        miss: [[Math.floor(num / s), R`Te faltó sumar 1 (la primera posición del kernel).`], [Math.floor((n - k) / s) + 1, R`Olvidaste el relleno: se suma $2P$ (relleno en ambos lados).`], [Math.floor((n + p - k) / s) + 1, R`El relleno va en **ambos** lados: $2P$.`]] };
  } },
  { id: 'g-campo', u: 11, name: 'Campo receptivo', make() {
      const ops = []; const n = ri(3, 5);
      for (let i = 0; i < n; i++) ops.push(i > 0 && Math.random() < 0.35 && ops[ops.length - 1] !== 'p' ? 'p' : 'c');
      if (!ops.includes('p')) ops.splice(2, 0, 'p');
      let rf = 1, j = 1, flat = 1; const st = [];
      for (const o of ops) {
        if (o === 'c') { st.push(R`**conv $3\times3$:** suma $2\cdot\text{paso}=2\cdot${j}=${2 * j}$ → $${rf}+${2 * j}=${rf + 2 * j}$.`); rf += 2 * j; flat += 2; }
        else { st.push(R`**max pool $2\times2$:** suma $1\cdot\text{paso}=${j}$ → $${rf}+${j}=${rf + j}$; desde aquí el paso es $${2 * j}$.`); rf += j; j *= 2; flat += 1; }
      }
      return { q: R`Secuencia: ${ops.map(o => o === 'c' ? 'conv $3\\times3$' : 'max pool $2\\times2$ (paso 2)').join(' → ')}. ¿Campo receptivo final (píxeles por lado)?`,
        a: rf, tol: 0, dec: 0,
        steps: [R`**Idea.** El campo receptivo es cuántos píxeles de la entrada "ve" una neurona. Cada capa de kernel $k$ lo agranda en $(k-1)$ por el **paso acumulado**, y cada pooling de paso 2 duplica el paso de las capas siguientes.`,
          R`**Parte** con 1 píxel y paso acumulado 1.`].concat(st, [R`**Resultado.** Campo receptivo de $${rf}\times${rf}$ píxeles.`]),
        h: 'Lleva la cuenta del paso acumulado.', help: R`$RF\mathrel{+}=(k-1)\cdot\text{paso}$`, s: [['10', 16]],
        ...(flat !== rf ? { miss: [[flat, R`Sumaste como si el paso fuera siempre 1: después de cada pooling, las capas siguientes suman el **doble**.`]] } : {}) };
  } },
  ];
  G.GENS = gens;
})(typeof window !== 'undefined' ? window : globalThis);
