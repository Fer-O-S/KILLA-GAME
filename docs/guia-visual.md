# Guía visual: tinta y sombra dura

## Principios

1. **Línea.** Todo lo jugable lleva contorno de tinta grueso; los fondos no llevan contorno. Así se distingue qué importa.
2. **Color.** Plano, con una sola sombra de borde duro (`cel` y `mass`, en `js/paint.js`). La luz viene de arriba a la derecha.
3. **Killa.** Camisa y pantalón blancos, faja, pañuelo y vincha rojos. Proporción realista; la faja y la trenza tienen inercia.
4. **Pompón y torito.** Llama de vellón ondulado con manta tejida; torito pardo con cinta tejida.
5. **Animación.** Los pies se colocan con cinemática inversa y siguen el suelo sin patinar. El salto cambia de pose según la velocidad vertical.
6. **Fondos.** Cada nivel tiene una hora del día y tres zonas (`THEMES`, en `js/worlds.js`). Cuanto más lejos, más velado.
7. **Efectos.** Un golpe es el único efecto grande: destello, pausa de 70 ms y sacudida (anulada con `prefers-reduced-motion`).
8. **Interfaz.** Granos de maíz (energía), quipu (avance), chakanas (estrellas), estandarte tejido (pausa y resultados).

## Código de lectura

| Señal | Significado |
|---|---|
| Cima clara | Se puede pisar |
| Arbusto | Frena y no deja saltar |
| Magenta | Daña |
| Turquesa | Impulsa |
| Brillo dorado | Se recoge |

## Medidas de salto

Medidas con la simulación real (`node test.js`). La fuerza de salto y la gravedad son las del juego original.

| | Valor |
|---|---|
| Altura del salto (siempre completo) | 150 px |
| Tiempo en el aire | 0,72 s |
| Duración de la barrida | 0,65 s |
| Velocidad entre arbustos | 50 % |
| Energía al empezar / por mazorca | 40 / 25 de 100; no se recarga sola |
| Grosería (flecha izquierda) | cuesta 40 px de ventaja, da 35 de energía si no tropieza; espera de 6 s |
| Alcance por nivel | 268, 290, 305, 326 y 348 px |
| Desnivel que se sube corriendo | 26 px |

## Dificultad

`node test.js` incluye un jugador simulado que cuenta cuántos tropiezos perdona cada nivel: 9, 7, 6, 5 y 4. La prueba falla si un nivel perdona más que el anterior o si se puede ganar sin mazorcas. Se ajusta con `creep`, `food` y `tight` en `LEVELS`.

Las frases de nivel (`PIECES`, en `js/levels.js`) miden distancias en segundos de carrera. Para cambiar un nivel se edita su `plan` y se ejecuta `node test.js`.

## Recursos y licencias

Todo el arte se genera con el código del proyecto al cargar; no hay imágenes, fuentes ni sonidos externos.

| Familia | Archivo |
|---|---|
| Pinceles, tejidos y alfabeto de rótulos | `js/paint.js` |
| Cielos, montañas, 12 tipos de utilería y 11 hitos | `js/worlds.js` |
| Obstáculos, plataformas y suelo | `js/props.js` |
| Killa, Pompón y el torito | `js/cast.js` |
| Entradas de nivel | `js/intro.js` |
| Interfaz, portada y sonido sintetizado | `js/game.js` |

Las skills en `.claude/skills` vienen de `gamedev-skills/awesome-gamedev-agent-skills` y solo sirven para desarrollar: no forman parte del juego.
