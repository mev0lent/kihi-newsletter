# Versandcheckliste

Für jede Ausgabe eine Kopie dieser Checkliste in das Versandprotokoll übernehmen oder dort die Prüfung mit Datum und verantwortlicher Person dokumentieren. Keine Empfängeradressen eintragen.

## Lokal

- [ ] Neue Ausgabe aus einem der drei Master erstellt; alle `[[MARKER]]` ersetzt.
- [ ] Ausgabe, Betreff und Vorschautext stimmen überein.
- [ ] Termine einschließlich Jahr, Wochentag, Uhrzeit und Ort geprüft; keine alten Beispieltermine übernommen.
- [ ] Bilder, Beschreibungen, Veröffentlichungsrechte und verlinkte Inhalte geprüft.
- [ ] Spendenkonto und vorbefüllte E-Mail-Texte geprüft. Betragsbuttons öffnen eine E-Mail und führen keine Zahlung aus.
- [ ] `node preflight.mjs AUSGABE.html` ohne Fehler ausgeführt; Hinweise abgearbeitet.

## Brevo und echte Testnachrichten

- [ ] Absender und Domain-Authentifizierung geprüft.
- [ ] Empfängerliste und Ausschlüsse stimmen; Abmeldungen und Sperren bleiben wirksam.
- [ ] Nur falls die Ausgabe `contact.FIRSTNAME` nutzt: Vorschau mit und ohne Vorname geprüft, außerdem mit Umlauten und Sonderzeichen im Namen.
- [ ] Testmails in Gmail, Outlook und Apple Mail geprüft; Desktop und schmale Mobilansicht, Bilder deaktiviert, lesbare Texte und Links. Nicht verfügbare Clients ausdrücklich als ungeprüft dokumentiert.
- [ ] Berichtsspalten, Terminbereich, Spendenbuttons und Patenpferd ohne abgeschnittene Inhalte geprüft.
- [ ] Alle Bild- und Weblinks im empfangenen Test geöffnet; Browseransicht funktioniert.
- [ ] Kein sichtbarer Vorlagen-Code und keine Bearbeitungsmarker in der empfangenen Nachricht.
- [ ] Abmeldelink mit einem eigenen Testkontakt geprüft. Falls Brevos Testmail keine echte Abmeldung erlaubt: separate Kampagne nur an eigene Testkontakte verwenden.
- [ ] Nach Abmeldung ist der Testkontakt für weitere Newsletter gesperrt. Eine nachfolgende Testkampagne an eine Testliste erreicht ihn nicht.
- [ ] Bei Einrichtung oder Formularänderung: Anmeldung mit eigener Testadresse geprüft; vor Bestätigung kein Newsletter, nach Bestätigung korrekter Status und Nachweis.
- [ ] Endgültige Nachricht nach Brevo-Verarbeitung vollständig sichtbar; keine Kürzung am Ende.

## Freigabe und Abschluss

- [ ] Zuständige Person hat Inhalt und Empfängerwahl freigegeben; Protokoll ausgefüllt.
- [ ] Versandzeitpunkt und Kontozeitzone geprüft.
- [ ] Verfügbares Kontingent geprüft. Bei mehr als 300 Empfängern im Free-Paket Fortsetzung an Folgetagen eingeplant.
- [ ] Bei Fortsetzung dieselbe Kampagne per Requeue verwendet, keine Kopie an die gesamte Liste versendet.
- [ ] Kampagnenbericht zeigt die endgültig verarbeiteten Empfänger; Abweichungen erklärt und Bounces geprüft.
- [ ] Erst nach Abschluss Status und Abschlussdatum im Protokoll eingetragen; finale Datei unverändert aufbewahrt.
