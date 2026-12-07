---
source: 2d797229a185
---

# Video und Audio

## Video

### Von einer URL

1. Öffne in der Werkzeugleiste **Einfügen** und klicke unter **Medien** auf **Video von URL…** (oder **Video hochladen…** für eine Datei).
2. Füge eine Video-URL ein (MP4, WebM oder Ogg).
3. Das Video erscheint mit Wiedergabesteuerung auf der Folie.

### Durch Hochladen

1. Klicke auf den Upload-Pfeil neben der Video-Schaltfläche.
2. Wähle eine Videodatei auf deinem Computer aus.
3. Die Datei wird auf den Server hochgeladen und in die Folie eingebettet.

### Video-Eigenschaften

Wähle das Video aus, um es im rechten Bereich einzustellen:

- **Steuerung**: Wiedergabesteuerung anzeigen oder ausblenden
- **Autoplay**: Wiedergabe starten, sobald die Folie aktiv wird
- **Schleife**: nach dem Ende wiederholen
- **Stumm**: ohne Ton starten (in den meisten Browsern für Autoplay nötig)
- **Objektanpassung**: `contain` oder `cover`
- **Vorschaubild**: ein Bild, das vor dem Start der Wiedergabe angezeigt wird

::: tip
Damit Autoplay in den meisten Browsern funktioniert, musst du zusätzlich **Stumm** aktivieren. Browser blockieren Autoplay mit Ton, um unerwünschte Geräusche zu verhindern.
:::

## Audio

1. Öffne in der Werkzeugleiste **Einfügen** und klicke unter **Medien** auf **Audio hochladen…**.
2. Gib die URL einer Audiodatei ein oder lade eine Datei hoch.
3. Ein Audioplayer erscheint auf der Folie.

Audio unterstützt dieselben Optionen wie Video: Steuerung, Autoplay, Schleife und Stumm.

## 3D-Modelle

Zeige ein Bauteil oder eine Baugruppe, die du und dein Publikum drehen könnt.

1. Öffne in der Werkzeugleiste **Einfügen** und wähle unter **Medien** **3D-Modell…**.
2. Wähle eine **STL**- oder **GLB**-Datei. Die meisten CAD-Programme können eines dieser Formate exportieren (SolidWorks, Fusion, Onshape, FreeCAD, Blender).
3. Das Modell erscheint passend eingerahmt auf der Folie.

Ziehe, um es zu drehen, scrolle zum Zoomen und ziehe mit der rechten Maustaste zum Verschieben. Das funktioniert beim Präsentieren und im Editor, sobald das Modell ausgewählt ist.

### Modell-Eigenschaften

Wähle das Modell aus, um es im rechten Bereich einzustellen:

- **Ansicht**: der Blickwinkel zu Beginn (isometrisch, vorne, oben oder rechts)
- **Hochachse**: welche Richtung oben ist. **Auto** verwendet Z für STL-Dateien, wie in CAD üblich, und Y für GLB-Dateien, wie glTF es festlegt. Ändere die Einstellung, wenn das Modell auf der Seite liegt.
- **Farbe (STL)**: die Farbe einer STL-Datei, die keine eigene hat. GLB-Dateien behalten ihre eigenen Materialien.
- **Hintergrund**: standardmäßig transparent, sodass die Folie durchscheint
- **Selbst drehen**: dreht sich langsam und pausiert, während jemand es zieht
- **Kanten anzeigen**: zeichnet scharfe Kanten nach, wie CAD-Programme
- **STL-/GLB-Datei ersetzen**: einen neuen Export einsetzen und die Einstellungen behalten

::: tip
Exportiere GLB-Dateien ohne Draco- oder meshopt-Komprimierung; der Viewer kann diese noch nicht lesen. Bei STEP- oder IGES-Dateien exportierst du zuerst eine STL- oder GLB-Datei aus deinem CAD-Programm.
:::
