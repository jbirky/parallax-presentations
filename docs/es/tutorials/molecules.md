---
source: 48c4becfb25f
---

# Moléculas

Coloca una molécula o proteína en 3D en una diapositiva, desde PubChem, el Protein Data Bank o un archivo de estructura propio. Puedes girarla y hacer zoom en el lienzo, y tanto tú como tu público pueden girarla mientras presentas. Las moléculas se dibujan con [3Dmol.js](https://3dmol.org).

## Agregar una

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Molécula**.
2. Elige de dónde viene la estructura:
   - **PubChem**: escribe el nombre o el CID de un compuesto (`caffeine`, `aspirin`, `2519`). Obtienes la forma 3D que PubChem calculó para él.
   - **Protein Data Bank**: escribe un ID de PDB (`1UBQ`, `4HHB`). Las entradas demasiado grandes para el formato PDB vienen en mmCIF.
   - **Archivo**: sube un archivo PDB, mmCIF, SDF, MOL, MOL2, XYZ, PQR o GRO de hasta 50 MB.
3. Haz clic en **Agregar**.

La estructura se guarda con la presentación, como una imagen subida, así que para presentar no necesitas PubChem, el PDB ni internet.

Para usar otra estructura más adelante, selecciona la molécula y haz clic en **Cambiar molécula…** en el panel derecho. Se conservan tus ajustes de estilo.

## Girarla

Cuando una molécula está seleccionada en el lienzo, y siempre que se presenta:

- Arrastra para girarla.
- Desplázate para hacer zoom.
- Arrastra con Ctrl (o con el botón central) para moverla.

Para mover el elemento en sí por el lienzo, primero haz clic fuera de él y luego arrástralo.

## Vista inicial

Una molécula empieza encuadrada para que quepa completa. Para que empiece desde otro ángulo, gírala en el lienzo y haz clic en **Conservar esta vista** en el panel derecho. **Restablecer vista** vuelve al encuadre completo.

## Estilo

| Ajuste | Qué hace |
|---|---|
| **Estilo** | **Auto** dibuja las proteínas y los ácidos nucleicos como cintas y todo lo demás como esferas y varillas. También puedes elegir Cintas, Esferas y varillas, Varillas, Relleno de espacio o Alambre. En las cintas, los ligandos y los iones se dibujan como esferas y varillas con carbonos verdes, y el agua se omite. |
| **Color** | **Auto** colorea las cintas como un arcoíris del extremo N al extremo C, y los átomos por elemento. También puedes colorear por elemento, por cadena, como arcoíris o por estructura secundaria. |
| **Fondo** | Transparente de forma predeterminada, para que la diapositiva se vea detrás. Desmarca **Transparente** para darle un color propio. |
| **Mostrar hidrógenos** | Dibuja los átomos de hidrógeno si el archivo los incluye. |
| **Mostrar superficie** | Agrega una superficie molecular translúcida. En proteínas grandes, calcularla tarda unos segundos. |
| **Girar sola** | La hace girar lentamente mientras se muestra. Al tomarla, deja de girar. |

## Citar PubChem

Para un compuesto de PubChem, haz clic en **Citar PubChem** en la sección **Cita** del panel derecho. Parallax obtiene el registro del compuesto desde PubChem y:

- agrega a tu biblioteca la cita de PubChem para él, tal como la da su botón **Cite**: *National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 2519, Caffeine.*, con enlace al registro, y
- lo acredita debajo de la molécula como **PubChem CID 2519**, con enlace al confórmero 3D del compuesto, que es como PubChem pide que se acredite una estructura 3D reutilizada.

El pie cita la entrada de la biblioteca, así que el registro aparece en la [diapositiva de referencias](/tutorials/citations#references-slide). Si vuelves a citar el mismo compuesto, se usa la entrada que ya existe. Puedes cambiar el texto, el color y la posición del pie igual que en una imagen ([Citas de imágenes](/tutorials/citations#image-and-molecule-citations)).

## Impresión y exportación

- **PDF**: dibuja la molécula como empieza, sin movimiento.
- **HTML sin conexión**: incluye la estructura, pero carga 3Dmol.js desde internet, igual que los modelos 3D cargan su visor.
- **PowerPoint (.pptx)**: omite las moléculas, como otros elementos incrustados.

Los clics en una molécula la giran, así que no puede tener una acción de clic propia. El clic o el paso del cursor sobre otro elemento sí pueden mostrarla u ocultarla.

## Ecuaciones químicas

Para escribir una reacción en un cuadro de texto o un bloque de LaTeX, usa `\ce{…}`. Consulta [Ecuaciones químicas](/tutorials/using-latex#chemical-equations).
