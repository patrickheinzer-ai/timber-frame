# timber-frame.ch

Statische Website der Möbelschreinerei timber-frame (Patrick Heinzer, Hünenberg See ZG).
Kein Build-Schritt: was im Repo liegt, wird von Netlify unverändert ausgeliefert.

## Aufbau

```
index.html          Die ganze Seite (eine Datei)
css/site.css        Gestaltung
js/site.js          Galerie, Berichte, Pop-ups, Cookie-Einwilligung
fonts/              Archivo als variable Schrift, selbst gehostet
bilder/             Fotos (vom CMS verwaltet, max. 2000 px Kante)
admin/              Decap CMS – Inhaltsverwaltung, nicht öffentlich verlinkt
```

## Inhalte ändern

Alles Redaktionelle liegt in drei JSON-Dateien und wird unter
`timber-frame.ch/admin/` im CMS gepflegt — nicht von Hand bearbeiten,
ausser man weiss, was man tut:

| Datei            | Rubrik im CMS       | Inhalt                                    |
|------------------|---------------------|-------------------------------------------|
| `galerie.json`   | Galerie             | Werke: Bild, Titel, Holzart               |
| `berichte.json`  | Aus der Werkstatt   | Projektberichte: Titel, Datum, Bild, Text |
| `leistungen.json`| Leistungen          | Was ich mache: Titel, Kurztext, Pop-up    |

Im Text eines Berichts erzeugt eine leere Zeile einen neuen Abschnitt.
Jeder Bericht ist über `timber-frame.ch/#bericht=<titel-als-slug>` direkt verlinkbar.

## Technik

- **Hosting:** Netlify, Deploy direkt aus `main`
- **CMS:** Decap mit Git Gateway (Netlify Identity)
- **Formular:** Formspree
- **Statistik:** Google Analytics, lädt erst nach Einwilligung
- **Sicherheit:** `_headers` setzt eine Content-Security-Policy ohne `unsafe-inline`.
  Deshalb keine Inline-Styles und keine Inline-Skripte im HTML — neue Gestaltung
  gehört in `css/site.css`, neue Logik in `js/site.js`.
- **`_redirects`:** die früheren Segeltörn-Seiten leiten dauerhaft auf toernzeit.ch

## Bilder

Vor dem Hochladen auf max. 2000 px lange Kante verkleinern. Die Originale in voller
Auflösung gehören ins eigene Archiv, nicht ins Repo.
