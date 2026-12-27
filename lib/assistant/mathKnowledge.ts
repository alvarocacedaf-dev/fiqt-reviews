import type { Entry } from './knowledge';

// Topic, specific student question and reviewed explanation. IDs follow the topic, not its position.
const topics = `
números naturales|para qué sirven los naturales|Sirven para contar 1, 2, 3… Según la convención también incluyen el cero.
números enteros|qué números forman Z|Incluyen el cero, los naturales positivos y sus opuestos. Por ejemplo, −4 es entero.
números racionales|qué números forman Q|Se escriben como a/b con enteros y b distinto de cero. Por ejemplo, 0,75 = 3/4.
números irracionales|qué es un irracional|No admiten una fracción exacta de enteros. Su decimal es infinito y no periódico, como √2.
números reales|qué números forman R|Reúnen racionales e irracionales y corresponden a los puntos de la recta numérica.
valor absoluto|cómo quitar las barras de módulo|Es la distancia al cero. Si x es negativo, devuelve −x. Por ejemplo, |−7| = 7.
fracciones equivalentes|cómo saber si dos fracciones son iguales|a/b y c/d representan lo mismo si ad = bc y ambos denominadores son distintos de cero.
simplificación de fracciones|cómo reducir una fracción|Divide numerador y denominador por su máximo común divisor. Así 12/18 se reduce a 2/3.
suma de fracciones|cómo sumar fracciones distintas|Busca un denominador común y suma los numeradores. 1/2 + 1/3 = 3/6 + 2/6 = 5/6.
producto de fracciones|cómo multiplicar fracciones|Multiplica numeradores entre sí y denominadores entre sí. (2/3)(3/5) = 2/5.
división de fracciones|cómo dividir fracciones|Multiplica por la fracción inversa del divisor, que debe ser distinto de cero. (1/2)/(3/4) = 2/3.
números primos|cómo reconocer un primo|Un entero mayor que 1 es primo si sus únicos divisores positivos son 1 y él mismo. Por ejemplo, 13.
máximo común divisor|cómo hallar el mcd|Elige los factores primos comunes con el menor exponente. El MCD de 12 y 18 es 6.
mínimo común múltiplo|cómo hallar el mcm|Para enteros positivos toma todos los factores primos con su mayor exponente. El MCM de 4 y 6 es 12.
regla de signos|cuánto da negativo por negativo|Al multiplicar o dividir, signos iguales dan positivo y distintos dan negativo. (−2)(−3) = 6.
jerarquía de operaciones|qué operación se hace primero|Primero paréntesis, luego potencias, después productos y divisiones, al final sumas y restas. 2+3×4 = 14.
proporcionalidad directa|cuándo dos variables son directamente proporcionales|Si y = kx, la razón y/x es constante para x distinto de cero. Al duplicar x se duplica y.
proporcionalidad inversa|cuándo dos variables son inversamente proporcionales|Si xy = k constante distinta de cero, duplicar x reduce y a la mitad.
regla de tres simple|cómo resolver una regla de tres directa|Si a corresponde a b y c a x en proporción directa, x = bc/a. Si 2 cuestan 6, 5 cuestan 15.
porcentajes|cómo sacar el porcentaje de una cantidad|Divide el porcentaje entre 100 y multiplica por el total. El 15 % de 250 es 37,5.
variación porcentual|cómo calcular el aumento porcentual|Con base inicial positiva usa 100(final − inicial)/inicial. Pasar de 80 a 100 es subir 25 %.
notación científica|cómo escribir en potencias de diez|Escribe el número no nulo como a×10ⁿ con 1 ≤ |a| < 10 y n entero. 0,0042 = 4,2×10⁻³.
cifras significativas|cuántas cifras significativas tiene un decimal|Cuenta desde el primer dígito no nulo e incluye los ceros finales indicados como precisión decimal. 0,00450 tiene tres.
redondeo decimal|cómo redondear a dos decimales|Mira la tercera cifra. En el redondeo usual de positivos, desde 5 aumenta una unidad la segunda. 1,237 pasa a 1,24.
error absoluto|cómo medir el error sin signo|Calcula |aproximación − referencia|. Si aproximas 10 por 9,8 el error absoluto es 0,2.
error relativo|cómo calcular el error en porcentaje|Divide el error absoluto por el valor absoluto de la referencia no nula. Multiplica por 100 para expresarlo en porcentaje.
leyes de exponentes|cómo multiplicar potencias de igual base|Al multiplicar potencias de la misma base suma exponentes. Por ejemplo, 2³·2² = 2⁵ = 32.
exponente negativo|cómo pasar una potencia al denominador|Para a distinto de cero, a⁻ⁿ = 1/aⁿ. Por ejemplo, 2⁻³ = 1/8.
raíz cuadrada|qué significa sacar raíz|La raíz cuadrada principal de a ≥ 0 es el número no negativo cuyo cuadrado es a. √25 = 5.
racionalización|cómo eliminar una raíz del denominador|Multiplica arriba y abajo por un factor que elimine el radical. Por ejemplo, 1/√2 = √2/2.
logaritmos|qué es un logaritmo|log_b(x) es el exponente y que cumple bʸ = x, con x y b positivos y b distinto de 1. log₂(8) = 3.
logaritmo natural|qué significa ln|Es el logaritmo en base e. Para x positivo, e elevado a ln(x) devuelve x.
propiedades de logaritmos|cómo separar el logaritmo de un producto|Para argumentos positivos, log(ab) = log(a)+log(b) y log(a/b) = log(a)−log(b), usando la misma base.
cambio de base logarítmica|cómo calcular logaritmos en otra base|Usa log_b(x) = ln(x)/ln(b) con x y b positivos y b distinto de 1.
factor común|cómo extraer un factor|Saca lo que multiplica a todos los términos. Por ejemplo, 6x² + 9x = 3x(2x + 3).
diferencia de cuadrados|cómo factorizar a cuadrado menos b cuadrado|a² − b² = (a−b)(a+b). Por ejemplo, x²−9 = (x−3)(x+3).
cuadrado de un binomio|cómo desarrollar una suma al cuadrado|(a+b)² = a²+2ab+b². Para una resta cambia el signo del término central.
cubo de un binomio|cómo desarrollar una suma al cubo|(a+b)³ = a³+3a²b+3ab²+b³. Los coeficientes son 1, 3, 3, 1.
teorema del binomio|cómo expandir un binomio de grado n|Para n entero no negativo, suma C(n,k)aⁿ⁻ᵏbᵏ desde k=0 hasta n para desarrollar (a+b)ⁿ.
ecuación lineal|cómo despejar x en primer grado|En ax+b=0 con a distinto de cero, x=−b/a. En 3x−6=0 obtienes x=2.
ecuación cuadrática|cuál es la fórmula general de segundo grado|Para ax²+bx+c=0 con a distinto de cero, x = (−b ± √(b²−4ac))/(2a).
discriminante cuadrático|cómo saber cuántas raíces reales hay|Para una cuadrática real calcula b²−4ac. Positivo indica dos raíces reales, cero una doble y negativo ninguna real.
inecuaciones|cuándo se invierte el signo de desigualdad|Al multiplicar o dividir por un número negativo invierte la desigualdad. De −2x < 6 se obtiene x > −3.
intervalos reales|qué significan los corchetes y paréntesis|Un corchete incluye el extremo y un paréntesis lo excluye. [1,3) significa 1 ≤ x < 3.
unión de conjuntos|cómo juntar dos conjuntos|A ∪ B contiene los elementos que pertenecen a A, a B o a ambos, sin duplicados.
intersección de conjuntos|cómo encontrar elementos comunes|A ∩ B contiene solo los elementos presentes en ambos conjuntos. Si no comparten ninguno, es el conjunto vacío.
números complejos|qué es la unidad imaginaria|Un complejo se escribe a+bi, con a y b reales e i² = −1. Su parte imaginaria es b.
conjugado complejo|cómo conjugar un número complejo|Cambia el signo de la parte imaginaria. El conjugado de 3+2i es 3−2i.
módulo complejo|cómo hallar la magnitud de un complejo|El módulo de a+bi es √(a²+b²). El de 3+4i vale 5.
forma polar compleja|cómo escribir un complejo en forma polar|Para z distinto de cero usa z=r(cos θ+i sen θ), donde r es su módulo y θ su argumento.
función matemática|qué es una función|Asigna exactamente una salida a cada entrada de su dominio. Si f(x)=x², entonces f(3)=9.
dominio de una función|cómo hallar el dominio|Busca las entradas permitidas. En los reales excluye denominadores nulos, raíces pares de negativos y logaritmos de valores no positivos.
rango de una función|cómo hallar la imagen de una función|Es el conjunto de salidas alcanzadas. Para f(x)=x² con dominio real, el rango es [0,∞).
función inyectiva|cómo saber si una función es uno a uno|Entradas distintas deben dar salidas distintas. Una horizontal corta su gráfica como máximo una vez.
función sobreyectiva|qué significa que una función sea sobre|Cada elemento del conjunto de llegada debe tener al menos una preimagen. El rango coincide con el codominio.
función inversa|cómo invertir una función|Para una biyección intercambia x e y y despeja y. Si f(x)=2x+1, su inversa es (x−1)/2.
composición de funciones|cómo calcular f de g|En (f∘g)(x) primero evalúa g(x) y luego aplica f al resultado. Comprueba ambos dominios.
función par|qué es simetría respecto al eje y|En un dominio simétrico, f(−x)=f(x). Por ejemplo, x² es par.
función impar|qué es simetría respecto al origen|En un dominio simétrico, f(−x)=−f(x). Por ejemplo, x³ es impar.
función exponencial|qué es crecimiento exponencial|En f(x)=aˣ con a>1, cada incremento de una unidad multiplica la salida por a. Con 0<a<1 hay decrecimiento.
pendiente de una recta|cómo calcular la inclinación entre dos puntos|m=(y₂−y₁)/(x₂−x₁). Si las abscisas coinciden, la recta vertical tiene pendiente indefinida.
ecuación de la recta|cómo usar la forma punto pendiente|Con pendiente m y punto (a,b), escribe y−b=m(x−a). Para una vertical usa x=a.
distancia entre puntos|cómo calcular distancia en el plano|Entre (a,b) y (c,d) la distancia es √((c−a)²+(d−b)²).
punto medio|cómo hallar el centro de un segmento|Promedia cada coordenada de los extremos. Entre (0,2) y (4,6) queda (2,4).
circunferencia|cuál es la ecuación del círculo en el plano|La frontera con centro (h,k) y radio r cumple (x−h)²+(y−k)²=r². Para incluir el interior usa ≤.
parábola|cómo hallar el vértice de una parábola|En y=ax²+bx+c con a distinto de cero, el vértice tiene x=−b/(2a). Sustituye esa x para obtener y.
elipse|qué caracteriza a una elipse|La suma de distancias a dos focos es constante. Centrada en el origen y alineada con los ejes cumple x²/a²+y²/b²=1.
hipérbola|qué caracteriza a una hipérbola|El valor absoluto de la diferencia de distancias a los focos es constante. Una forma típica es x²/a²−y²/b²=1.
teorema de Pitágoras|cómo encontrar la hipotenusa|En un triángulo rectángulo de catetos a y b, la hipotenusa mide √(a²+b²). Con 3 y 4 mide 5.
área del triángulo|cómo calcular la superficie triangular|Multiplica la base por la altura perpendicular y divide entre dos. Con base 8 y altura 3 resulta 12.
área del círculo|cómo calcular la superficie circular|Usa A=πr². Si conoces el diámetro, divídelo entre dos para obtener el radio.
longitud de circunferencia|cómo calcular el perímetro circular|La longitud es 2πr o π por el diámetro. Para r=3 resulta 6π.
volumen del cilindro|cómo calcular la capacidad de un cilindro|Multiplica el área de la base circular por la altura perpendicular. V=πr²h.
volumen del cono|cuánto ocupa un cono|V=πr²h/3. Es un tercio del volumen del cilindro de igual base y altura.
volumen de la esfera|cómo hallar el volumen esférico|V=4πr³/3. Al duplicar el radio, el volumen se multiplica por ocho.
radianes|cómo convertir grados a radianes|Multiplica los grados por π/180. Así, 90° equivalen a π/2 radianes.
seno trigonométrico|cómo calcular el seno de un ángulo|En un triángulo rectángulo divide el cateto opuesto al ángulo agudo entre la hipotenusa. sen(30°)=1/2.
coseno trigonométrico|cómo calcular el coseno de un ángulo|Para un ángulo agudo divide el cateto adyacente entre la hipotenusa. cos(60°)=1/2.
tangente trigonométrica|cómo calcular la tangente de un ángulo|tan(x)=sen(x)/cos(x) cuando el coseno es distinto de cero. tan(45°)=1.
identidad pitagórica|cuánto da seno cuadrado más coseno cuadrado|Para cualquier ángulo, sen²(x)+cos²(x)=1. Se deduce del círculo unitario.
ángulo doble|cómo expandir seno y coseno del doble|sen(2x)=2 sen(x) cos(x) y cos(2x)=cos²(x)−sen²(x).
ley de senos|cómo relacionar lados con ángulos opuestos|En cualquier triángulo a/sen(A)=b/sen(B)=c/sen(C), emparejando cada lado con su ángulo opuesto.
ley de cosenos|cómo hallar el tercer lado con el ángulo incluido|Si C está entre a y b, entonces c²=a²+b²−2ab cos(C). Para 90° recuperas Pitágoras.
vectores|qué es una cantidad vectorial|Un vector tiene magnitud, dirección y sentido cuando es no nulo. En el plano se representa con componentes (x,y).
norma euclidiana|cómo hallar el módulo de un vector|Suma los cuadrados de sus componentes y saca la raíz cuadrada. La norma de (2,3,6) es 7.
vector unitario|cómo normalizar un vector|Divide el vector no nulo entre su norma. El resultado conserva el sentido y mide 1.
producto escalar|cómo calcular el producto punto|Multiplica componentes correspondientes y suma. (1,2)·(3,4)=11. Dos vectores no nulos son perpendiculares si da cero.
producto vectorial|cómo calcular el producto cruz|En tres dimensiones, a×b=(a₂b₃−a₃b₂, a₃b₁−a₁b₃, a₁b₂−a₂b₁). Es perpendicular a ambos vectores.
ángulo entre vectores|cómo hallar el ángulo entre dos vectores|Para vectores no nulos aplica arccos al producto escalar dividido por el producto de sus normas.
proyección vectorial|cómo proyectar un vector sobre otro|La proyección de u sobre v no nulo es [(u·v)/(v·v)]v. Representa la componente paralela a v.
matrices|qué es una matriz|Es una tabla rectangular. Una matriz de orden m×n tiene m filas y n columnas.
producto de matrices|cómo multiplicar dos matrices|Para A de m×n y B de n×p, AB tiene tamaño m×p. Cada entrada es el producto punto de una fila de A y una columna de B.
matriz transpuesta|cómo transponer una matriz|Intercambia filas y columnas. Si A tiene tamaño 2×3, su transpuesta tiene tamaño 3×2.
determinante de orden dos|cómo hallar el determinante de una matriz 2x2|Para filas (a,b) y (c,d) calcula ad−bc. Si es cero, la matriz carece de inversa.
matriz inversa|cuándo una matriz es invertible|Una matriz cuadrada tiene inversa si su determinante es distinto de cero. Al multiplicarla por su inversa obtienes la identidad.
rango matricial|cómo hallar el rango de una matriz|Escalona la matriz y cuenta sus pivotes. Es la cantidad máxima de columnas linealmente independientes.
eliminación de Gauss|cómo resolver sistemas por escalonamiento|Forma la matriz aumentada, elimina entradas bajo los pivotes y resuelve hacia atrás. Una fila 0=1 indica incompatibilidad.
regla de Cramer|cómo resolver un sistema con determinantes|En Ax=b con determinante no nulo, xᵢ=det(Aᵢ)/det(A). Aᵢ reemplaza la columna i por b.
autovalores|cómo hallar valores propios|Para una matriz cuadrada resuelve det(A−λI)=0. Cada raíz λ es un valor propio.
autovectores|cómo calcular vectores propios|Para un valor propio λ resuelve (A−λI)v=0. Cada solución no nula cumple Av=λv.
límites|qué es un límite|Describe a qué valor se acerca f(x) cuando x se aproxima a un punto. Puede existir aunque la función no esté definida allí.
límites laterales|cuándo existe un límite bilateral|Compara lo que ocurre por izquierda y derecha. Si ambos límites laterales existen y coinciden, ese es el límite bilateral.
indeterminación cero sobre cero|qué hacer si un límite da cero entre cero|La sustitución directa no decide el límite. Intenta factorizar o racionalizar. Para x cercano a 1, (x²−1)/(x−1)=x+1 y el límite es 2.
continuidad|cuándo una función es continua|En un punto interior a, f(a) debe existir y coincidir con el límite de f(x) cuando x tiende a a.
asíntota vertical|cómo detectar una recta vertical asintótica|Si por algún lado f(x) tiende a infinito positivo o negativo al aproximarse a a, x=a es asíntota vertical.
asíntota horizontal|cómo hallar una recta horizontal asintótica|Si f(x) tiende a L finito cuando x tiende a más o menos infinito, y=L es una asíntota horizontal.
regla de L Hospital|cuándo usar lhopital|En cocientes 0/0 o ∞/∞ puedes tomar el límite de f′/g′ si se cumplen las hipótesis de derivabilidad, g′ no se anula cerca del punto y ese límite existe.
derivada|qué significa derivar|Mide la tasa instantánea de cambio. Es el límite de [f(x+h)−f(x)]/h cuando h tiende a cero, si existe.
derivada de una constante|cuánto vale la derivada de un número fijo|Una constante tiene derivada cero porque no cambia. Por ejemplo, d(7)/dx=0.
regla de la potencia|cómo derivar x elevado a n|Para entero positivo n, la derivada de xⁿ es nxⁿ⁻¹. Por ejemplo, (x⁴)′=4x³.
regla del producto|cómo derivar una multiplicación|(uv)′=u′v+uv′. Por ejemplo, (x sen x)′=sen x+x cos x.
regla del cociente|cómo derivar una división|(u/v)′=(u′v−uv′)/v² donde v no se anula. Respeta el orden de la resta.
regla de la cadena|cómo derivar una función compuesta|Deriva la función exterior evaluada en la interior y multiplica por la derivada interior. (sen(x²))′=2x cos(x²).
derivación implícita|cómo derivar sin despejar y|Deriva ambos lados respecto a x considerando y como función de x. En x²+y²=1 obtienes y′=−x/y si y es distinto de cero.
derivada del seno|cómo derivar sen x|En radianes, (sen x)′=cos x. Con argumento u usa cos(u)u′.
derivada del coseno|cómo derivar cos x|En radianes, (cos x)′=−sen x. Por ejemplo, (cos 2x)′=−2 sen(2x).
derivada de la tangente|cómo derivar tan x|En radianes, (tan x)′=1/cos²(x) donde la tangente está definida.
derivada exponencial|cómo derivar e elevado a x|La derivada de eˣ es eˣ. Para a positivo, (aˣ)′=aˣ ln(a).
derivada del logaritmo natural|cómo derivar ln x|Para x positivo, (ln x)′=1/x. Para u positivo, (ln u)′=u′/u.
derivada de la raíz cuadrada|cómo derivar raíz de x|Para x>0, (√x)′=1/(2√x). Puedes escribir la raíz como potencia de exponente 1/2.
recta tangente|cómo hallar la tangente a una curva|Si f es derivable en a, usa y=f(a)+f′(a)(x−a). Su pendiente es f′(a).
puntos críticos|cómo encontrar candidatos a extremos|Busca puntos interiores del dominio donde f′ sea cero o no exista. Para extremos absolutos revisa también los extremos incluidos del intervalo.
máximos y mínimos|cómo clasificar extremos con la primera derivada|Si f es continua y f′ cambia de positivo a negativo hay máximo local. El cambio de negativo a positivo indica mínimo local.
concavidad|cómo usar la segunda derivada|Si f″ es positiva en un intervalo hay concavidad hacia arriba. Si es negativa, hacia abajo.
punto de inflexión|cómo identificar cambio de concavidad|Busca un punto continuo donde cambie la concavidad. Que f″ sea cero no basta, como muestra x⁴ en cero.
teorema de Rolle|cuándo existe una tangente horizontal según Rolle|Si f es continua en [a,b], derivable dentro y f(a)=f(b) con a<b, hay algún c interior con f′(c)=0.
teorema del valor medio|qué relaciona la pendiente media con la instantánea|Si f es continua en [a,b] y derivable dentro, con a<b, existe c interior con f′(c)=(f(b)−f(a))/(b−a).
aproximación lineal|cómo aproximar con diferenciales|Cerca de a usa f(a+h) ≈ f(a)+hf′(a). Por ejemplo, √4,1 ≈ 2+0,1/4=2,025.
derivada parcial|cómo derivar respecto de una sola variable|Mantén las otras variables constantes. Para f=x²y, la parcial respecto de x es 2xy.
gradiente|qué significa nabla de una función|Agrupa las derivadas parciales. Para una función diferenciable, un gradiente no nulo señala la dirección de máximo crecimiento.
derivada direccional|cómo calcular el cambio en una dirección|Si f es diferenciable, multiplica escalarmente su gradiente por el vector unitario de la dirección elegida.
integral indefinida|qué es una primitiva|Busca F tal que F′=f. En un intervalo todas las primitivas difieren en una constante. ∫2x dx=x²+C.
integral definida|qué representa integrar entre dos límites|Acumula valores con signo. Las zonas bajo el eje horizontal restan. Para área geométrica integra el valor absoluto.
teorema fundamental del cálculo|cómo evaluar una integral con una primitiva|Si f es continua en [a,b] y F′=f, entonces ∫ de a a b de f(x) dx es F(b)−F(a).
constante de integración|por qué se pone más c al integrar|Al derivar se pierde cualquier constante aditiva. El término +C reúne todas las primitivas en un intervalo.
integral de potencias|cómo integrar x elevado a n|Para n distinto de −1, ∫xⁿ dx=xⁿ⁺¹/(n+1)+C en intervalos donde vale la regla de potencias.
integral de uno sobre x|cómo integrar el inverso de x|∫(1/x) dx=ln|x|+C en cada intervalo que excluya el cero.
integral exponencial|cómo integrar e elevado a x|∫eˣ dx=eˣ+C. Para k constante distinta de cero, ∫eᵏˣ dx=eᵏˣ/k+C.
integral del seno|cómo integrar sen x|En radianes, ∫sen(x) dx=−cos(x)+C. Compruébalo derivando el resultado.
integral del coseno|cómo integrar cos x|En radianes, ∫cos(x) dx=sen(x)+C. Para cos(3x) divide sen(3x) entre 3 y suma C.
integración por sustitución|cuándo hacer cambio de variable|Busca una función interior y su derivada como factor. En ∫2x cos(x²) dx toma u=x² y obtén sen(x²)+C.
integración por partes|cuándo utilizo integración por partes|Usa ∫u dv=uv−∫v du cuando derivar u simplifique el producto y puedas integrar dv. Por ejemplo, ∫xeˣ dx=xeˣ−eˣ+C.
fracciones parciales|cómo integrar un cociente de polinomios|Divide primero si el numerador tiene grado mayor o igual. Factoriza el denominador y descompón en fracciones más simples para integrar.
sustitución trigonométrica|cuándo sustituir x por seno|Para √(a²−x²) con a positivo toma x=a sen θ y θ entre −π/2 y π/2. La raíz se vuelve a cos θ.
integrales impropias|cómo integrar hasta infinito|Sustituye infinito por un límite finito variable y toma el límite al infinito. Si hay singularidades internas, estudia cada lado por separado.
área entre curvas|cómo encontrar el área encerrada|Integra la función superior menos la inferior entre los límites. Divide el intervalo cuando cambie el orden.
método de discos|cómo hallar volumen por revolución con discos|Integra πR² respecto al eje de giro usando cortes perpendiculares. Si hay hueco, resta πr² en cada sección.
método de capas cilíndricas|cómo usar cascarones cilíndricos|Usa cortes paralelos al eje y suma 2π por radio por altura por espesor, sin contar capas dos veces.
longitud de arco|cómo medir una curva con integrales|Para y=f(x) con derivada continua integra √(1+(f′(x))²) entre los extremos.
integrales dobles|cómo integrar en dos variables|Integra primero respecto a la variable interior manteniendo la otra fija. Luego integra el resultado sobre los límites exteriores.
sucesión|qué es una secuencia numérica|Asocia un término a cada índice natural. Por ejemplo, aₙ=1/n para n≥1 genera 1, 1/2, 1/3…
progresión aritmética|cómo hallar un término con diferencia fija|Suma la misma diferencia d en cada paso. El término n es a₁+(n−1)d.
progresión geométrica|cómo hallar un término con razón fija|Cada término multiplica al anterior por r. El término n es a₁rⁿ⁻¹.
serie infinita|qué significa sumar infinitos términos|Estudia el límite de las sumas parciales. Si existe y es finito, la serie converge a ese valor.
serie geométrica|cuándo converge una suma geométrica|Con primer término a y razón de módulo menor que 1, la suma infinita es a/(1−r). Ejemplo, 1+1/2+1/4+…=2.
serie armónica|por qué diverge la suma de inversos naturales|En 1+1/2+1/3+… agrupa los términos desde 1/2 en bloques de 1, 2, 4, 8… Cada bloque suma al menos 1/2.
criterio del cociente|cómo aplicar el criterio de D Alembert|Calcula el límite de |aₙ₊₁/aₙ|. Menor que 1 implica convergencia absoluta, mayor que 1 divergencia y 1 deja la duda abierta.
serie de Taylor|cómo aproximar con derivadas sucesivas|El polinomio de orden n suma f⁽ᵏ⁾(a)(x−a)ᵏ/k! para k de 0 a n. La serie representa a f donde el resto tiende a cero.
serie de Maclaurin|qué es Taylor centrado en cero|Es la serie de Taylor con a=0. Por ejemplo, eˣ=1+x+x²/2!+x³/3!+…
ecuación diferencial ordinaria|qué significa EDO|Relaciona una función de una variable con sus derivadas. Por ejemplo, y′=2y tiene soluciones y=Ce²ˣ.
variables separables|cómo separar una ecuación diferencial|Para y′=g(x)h(y), integra dy/h(y)=g(x)dx donde h no sea cero. Revisa aparte soluciones constantes con h(y)=0.
factor integrante|cómo resolver una EDO lineal de primer orden|En y′+p(x)y=q(x) multiplica por μ=exp(∫p dx). Así (μy)′=μq, que puedes integrar.
método de bisección|cómo buscar raíces dividiendo intervalos|Para f continua con signos opuestos en los extremos, evalúa el punto medio. Si no es raíz, conserva la mitad con cambio de signo.
método de Newton Raphson|cómo funciona Newton Raphson|Actualiza x al valor x−f(x)/f′(x). Empieza cerca de una raíz y evita derivadas cercanas a cero. Comprueba el residuo.
método de la secante|cómo aproximar una raíz sin derivar|Con puntos a y b usa c=b−f(b)(b−a)/(f(b)−f(a)). Repite con b y c si el denominador no es cero.
iteración de punto fijo|cómo resolver x igual a g de x|Repite x siguiente=g(x actual). Una contracción que lleva un intervalo cerrado a sí mismo garantiza convergencia allí.
interpolación lineal|cómo estimar entre dos datos|Entre (a,u) y (b,v) con a<b usa u+(v−u)(x−a)/(b−a). Une los datos con una recta.
interpolación de Lagrange|cómo construir un polinomio que pase por datos|Para cada nodo xᵢ multiplica yᵢ por el producto de (x−xⱼ)/(xᵢ−xⱼ) para j distinto de i. Suma los términos usando nodos distintos.
regla del trapecio|cómo aproximar una integral por trapecios|En [a,b] aproxima la integral por (b−a)(f(a)+f(b))/2. Para mejorar, subdivide y suma los trapecios.
regla de Simpson|cómo usar Simpson un tercio|En [a,b] usa (b−a)(f(a)+4f((a+b)/2)+f(b))/6. La versión compuesta necesita un número par de subintervalos iguales.
método de Euler|cómo aproximar una solución de EDO con Euler|Para y′=f(x,y) y paso h toma y siguiente=y+h f(x,y) y avanza x en h.
diferencias finitas|cómo aproximar una derivada con datos|La diferencia centrada aproxima f′(x) por [f(x+h)−f(x−h)]/(2h). Usa h no nulo y puntos equidistantes.
método de Gauss Seidel|cómo resolver un sistema iterando con valores nuevos|Despeja una incógnita por ecuación y actualiza en orden usando los valores recién calculados. La dominancia diagonal estricta garantiza convergencia.
método de Jacobi|cómo iterar un sistema usando valores anteriores|Despeja cada incógnita con diagonal no nula. Calcula toda la siguiente iteración usando únicamente el vector anterior.
mínimos cuadrados|cómo ajustar una recta a varios puntos|Elige pendiente e intercepto para minimizar la suma de cuadrados de las diferencias verticales entre observaciones y predicciones.
media aritmética|cómo sacar el promedio simple|Suma todos los datos y divide por la cantidad. Para 2, 4 y 9 obtienes 15/3=5.
media ponderada|cómo calcular un promedio con pesos|Suma cada valor multiplicado por su peso y divide por la suma de pesos. Con notas 12 y 18 de pesos 2 y 1 obtienes 14.
mediana estadística|cómo hallar la mediana|Ordena los datos. Con cantidad impar toma el central y con cantidad par promedia los dos centrales.
moda estadística|cómo hallar el dato más frecuente|Busca la frecuencia más alta. En 2, 3, 3, 5 la moda es 3. Puede haber varias modas.
varianza poblacional|cómo medir dispersión al cuadrado|Promedia los cuadrados de las desviaciones respecto a la media poblacional. Su unidad es la unidad original al cuadrado.
varianza muestral|por qué se divide entre n menos uno|Al estimar la media se pierde un grado de libertad. Para una muestra aleatoria independiente de la misma distribución, dividir la suma cuadrática por n−1 da un estimador insesgado de la varianza.
desviación estándar|cómo calcular la desviación típica|Saca la raíz cuadrada de la varianza. Expresa la dispersión en las mismas unidades de los datos.
rango intercuartílico|qué significa RIC en estadística|Resta el primer cuartil al tercero. Q₃−Q₁ mide la amplitud del 50 % central de los datos.
percentiles|qué significa percentil noventa|El percentil 90 es un umbral que deja aproximadamente el 90 % de las observaciones en él o por debajo. El cálculo depende del convenio.
frecuencia relativa|cómo calcular la proporción de una categoría|Divide su frecuencia absoluta por el total de observaciones. Si aparece 8 de 40 veces, su frecuencia relativa es 0,2.
factorial|qué significa n factorial|Para n entero positivo multiplica desde 1 hasta n. Por convenio 0!=1. Por ejemplo, 4!=24.
permutaciones|cuántas maneras hay de ordenar objetos distintos|Para ordenar n objetos distintos hay n! posibilidades. Si eliges y ordenas k sin repetir, hay n!/(n−k)!.
combinaciones|cómo elegir elementos sin importar el orden|Para elegir k de n objetos distintos sin repetir usa C(n,k)=n!/[k!(n−k)!]. Elegir 2 de 5 da 10.
probabilidad clásica|cómo calcular probabilidad con casos equiprobables|Divide casos favorables por casos posibles cuando todos son igualmente probables. En un dado justo la probabilidad de par es 3/6.
probabilidad complementaria|cómo calcular la probabilidad de que algo no ocurra|Resta de 1 la probabilidad del evento. Si P(A)=0,3, su complemento tiene probabilidad 0,7.
probabilidad condicional|cómo calcular la probabilidad dado otro evento|P(A dado B)=P(A∩B)/P(B) si P(B)>0. El conjunto de referencia se restringe a B.
eventos independientes|cómo saber si dos sucesos son independientes|Comprueba si P(A∩B)=P(A)P(B). Por ejemplo, dos lanzamientos independientes de moneda no se influyen.
eventos mutuamente excluyentes|qué son sucesos incompatibles|No pueden ocurrir juntos. Su intersección es vacía y la probabilidad de su unión es la suma de sus probabilidades.
teorema de Bayes|cómo actualizar una probabilidad con evidencia|Con P(B)>0 y P(A)>0 usa P(A dado B)=P(B dado A)P(A)/P(B). Permite invertir el condicionamiento.
esperanza matemática|cómo calcular el valor esperado discreto|Multiplica cada valor por su probabilidad y suma cuando la esperanza existe. Para un dado justo resulta 3,5.
distribución binomial|cómo calcular la probabilidad de k éxitos|Con n ensayos independientes y probabilidad fija p de éxito, P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ para k de 0 a n.
distribución normal|qué es la campana de Gauss|Es una distribución continua simétrica respecto a su media. Cerca del 68 % cae a una desviación estándar o menos de la media.
puntaje z|cómo estandarizar una observación|Resta la media y divide entre la desviación estándar positiva. z=2 indica dos desviaciones por encima de la media.
correlación de Pearson|cómo interpretar el coeficiente de correlación|Para variables con desviaciones positivas divide la covarianza entre el producto de las desviaciones. Va de −1 a 1 y mide asociación lineal, sin implicar causalidad.
covarianza|qué indica la covarianza|Es el promedio poblacional del producto de las desviaciones respecto a las medias. Un signo positivo indica tendencia a variar en el mismo sentido.
`;

const prompts = [
  '', 'qué es', 'qué significa', 'qué sabes de', 'explícame', 'definición de',
  'ejemplo de', 'cómo funciona', 'para qué sirve', 'cómo se usa', 'ayuda con',
  'no entiendo', 'tengo dudas sobre', 'quiero aprender sobre', 'repasemos',
  'en qué consiste', 'resumen de', 'concepto de', 'cómo se aplica', 'qué debo saber de',
  'me puedes explicar', 'necesito repasar', 'dame una explicación de', 'teoría de',
  'cuál es la idea de', 'cómo se interpreta', 'me cuesta entender', 'recuérdame',
];
const context = ['hola', 'profe', 'por favor', 'una duda', 'consulta', 'en matemáticas', 'para mi examen'];

export const mathKnowledge: Entry[] = topics.trim().split('\n').map(row => {
  const [topic, question, ...parts] = row.split('|');
  const answer = parts.join('|');
  return {
    id: 'math-' + topic.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ +/g, '-'),
    question: '¿' + question[0].toUpperCase() + question.slice(1) + '?',
    aliases: [...prompts.map(prefix => (prefix + ' ' + topic).trim()), ...context.map(prefix => prefix + ', ' + question)],
    answer, enabled: true, path: null,
  };
});
