# KIHI Newsletter

Drei gepflegte HTML-Vorlagen für den manuellen Versand mit Brevo. Kein Server, keine npm-Pakete und keine lokale Kontaktverwaltung.

| Vorlage | Inhalt |
|---|---|
| [newsletter-1-monatsbericht.html](newsletter-1-monatsbericht.html) | Design der Ausgabe Dezember 2026: Inhaltsübersicht, vier Berichtsformen (Akzentbalken mit Bild, dunkler Block mit Bilderpaar, Text mit Zahlenkacheln, zentrierter Zitatblock), Zahlenband, Termine, Spenden, Pferd des Monats und Schlussgruß |
| [newsletter-2-event-einladung.html](newsletter-2-event-einladung.html) | Einladung, Veranstaltungsdetails, Kartenreservierung und Helferaufruf |
| [newsletter-3-digest.html](newsletter-3-digest.html) | Kompakte Nachrichten, Termin, Patenschaft und Dank |

Die vorhandenen Dateien für April bis Juli 2026 sind historische Ausgaben und bleiben unverändert. Ihr tatsächlicher Versandstatus ist lokal nicht nachgewiesen. Juli war bei Beginn der Überarbeitung nicht in Git erfasst.

## Neue Ausgabe erstellen

1. Die passende Vorlage kopieren, z. B. nach `newsletter-2026-11.html`. Nicht eine alte Ausgabe als Ausgangspunkt verwenden.
2. Alle `[[MARKER]]` ersetzen: Ausgabe, Vorschautext, Texte, Termine, Bildadressen und Bildbeschreibungen. Nicht benötigte Inhaltsblöcke vollständig entfernen; optionale Blöcke sind in der Vorlage mit `OPTIONAL` gekennzeichnet. Berichts- und Terminblöcke dürfen kopiert werden. Für Abwechslung die Berichtsformen mischen, statt einen Block mehrfach hintereinander zu verwenden. Spalten sind als flexible Blöcke (`inline-block`) gebaut, die auf schmalen Bildschirmen von selbst untereinanderrutschen; Outlook nutzt die Tabellen in den `[if mso]`-Kommentaren. Wer Spaltenbreiten ändert, passt beide Stellen an und hält die Summe unter der Innenbreite (572 px, im Terminblock 568 px). Auf dem Handy nie `width:100%` zusammen mit seitlichem Innenabstand setzen: Das macht die Mail breiter als den Bildschirm, und Gmail verkleinert sie dann mit ungleichem Rand.
3. Texte in HTML korrekt schreiben: `&` als `&amp;`, `<` als `&lt;`, Anführungszeichen in Attributen als `&quot;`. Keine fremden HTML-Schnipsel ungeprüft einfügen. Bild- und Webadressen müssen absolute HTTPS-Adressen sein; Leerzeichen in Links als `%20` schreiben.
   Bilder liegen als JPG (max. ca. 1300 px breit) im Website-Repository unter `public/newsletter/JJJJ-MM/` und werden nach dem Push als `https://www.reiterhof-kinderhilfe.de/newsletter/JJJJ-MM/datei.jpg` ausgeliefert. Erst versenden, wenn die Bilder unter dieser Adresse erreichbar sind. Bereits versendete Bilder nie löschen oder umbenennen.
4. `{{ unsubscribe }}` und `{{ mirror }}` unverändert lassen. Die Anrede ist bewusst fest, ohne Vornamen. Der Preflight erlaubt `contact.FIRSTNAME` weiterhin, die Vorlagen nutzen es aber nicht. Nur diese Empfängerfunktionen werden von Brevo aufgelöst. Redaktionsinhalte sind gewöhnliches HTML.
5. Die Ausgabe lokal prüfen, in Brevo importieren und die [Versandcheckliste](VERSANDCHECKLISTE.md) abarbeiten.

## Lokale Prüfungen

Voraussetzung: Node.js 22 oder neuer. Im Projektordner ausführen:

```powershell
node --test preflight.test.mjs
node preflight.mjs --templates
node preflight.mjs newsletter-2026-11.html
```

`--templates` prüft nur die drei Masterdateien und erlaubt deren Bearbeitungsmarker. Das ist keine Versandfreigabe. Beim Prüfen einer konkreten Ausgabedatei werden verbliebene Marker als Fehler behandelt. Fehler setzen den Prozessstatus auf 1; Hinweise müssen vor dem Import geprüft werden.

Der Preflight findet unbekannte Brevo-Variablen, unvollständige Bedingungen, fehlende Abmeldelinks, fehlende Bildbeschreibungsattribute, lokale oder unsichere Linkadressen und einige aktive HTML-Inhalte. Leeres `alt=""` ist für rein dekorative Bilder erlaubt. Er warnt ab 80 KiB und blockiert ab 100 KiB HTML als lokale Größenregel. Die spätere Brevo-Verarbeitung kann die Nachricht vergrößern.

Der Preflight ist für die einfachen Projektvorlagen gedacht. Er ist kein HTML-Sanitizer und ersetzt weder Clienttests noch eine Prüfung der verlinkten Inhalte, der Erreichbarkeit, der Bildrechte oder der Angaben zu Terminen und Spendenkonto.

## Zuständigkeiten und Datenschutz

- Brevo verwaltet Anmeldung, Einwilligungsnachweise, Versand, Abmeldung und Sperrlisten. Die Einrichtung steht in der [Setup-Anleitung](setup-anleitung.md).
- Kontaktlisten, Zugangsdaten, API-Schlüssel und personenbezogene Testdaten gehören nicht ins Repository. Die [Git-Ausschlüsse](.gitignore) fangen verbreitete Dateiformate ab, ersetzen aber keine Prüfung vor dem Commit.
- Die [Versandcheckliste](VERSANDCHECKLISTE.md) enthält die noch nötigen Live-Prüfungen. Im [Versandprotokoll](VERSANDPROTOKOLL.md) werden Status und Kampagnen-ID ohne Empfängerdaten festgehalten.
- Keine automatischen Versendungen oder neuen Dienste einrichten. Erst wenn sich Fehler trotz der drei Master wiederholen, lohnt sich gemeinsame Template-Erzeugung.
