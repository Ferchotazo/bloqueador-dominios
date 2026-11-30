# bloqueador-dominios 🛑

Una extensión para Chrome que te muestra **a qué otros sitios se conecta cada página** que abrís (publicidad, rastreadores, etc.) y te deja bloquear los que quieras con un clic.

No viene con una lista gigante de cosas bloqueadas: la vas armando vos a medida que navegás, así no se rompe nada que no quieras. Igual marca en naranja los rastreadores conocidos y tiene un botón para bloquearlos a todos de una.

También sirve para bloquear sitios que te hacen perder tiempo 😉

## Cómo instalarla

Todavía no está en la tienda de Chrome, así que hay que cargarla a mano (es un minuto):

1. Arriba de todo en esta página: botón verde **Code** → **Download ZIP**, y lo descomprimís.
2. En Chrome entrá a `chrome://extensions`
3. Prendé el **Modo de desarrollador** (arriba a la derecha)
4. **Cargar descomprimida** → elegís la carpeta donde está el archivo `manifest.json`. Ojo que al descomprimir Windows suele meter una carpeta adentro de otra, tenés que elegir la de adentro.
5. Tocá el ícono del rompecabezas 🧩 y fijala para tenerla a mano

## Cómo se usa

Entrás a una página, tocás el ícono y ves la lista de sitios a los que se conectó:
- **propio**: es de la misma página
- **externo**: es de otro lado
- **rastreador**: publicidad o seguimiento conocido

Tocás **Bloquear** en los que no quieras y recargás. En el ícono te va mostrando cuántas cosas bloqueó en esa página.

En **Mi lista** podés agregar sitios a mano (por ejemplo `instagram.com`), y si entrás a uno bloqueado te aparece un cartel en vez de la página. La lista se puede exportar e importar.

El interruptor de arriba la pone en pausa.

## Cosas que no andan

- Si bloqueás algo que la página necesita, se puede romper (no carga un video, un botón no anda). Desbloquealo y recargá.
- Bloquear un sitio bloquea también todos sus subdominios.
