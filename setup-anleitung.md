# Newsletter mit Brevo einrichten

Diese Anleitung ist die gepflegte Fassung für Reiterhof Kinderhilfe e.V. Kontostatus, DNS und Einwilligungen müssen im jeweiligen System geprüft werden; diese Datei bestätigt keine abgeschlossene Einrichtung.

## 1. Konto und Versandvolumen

Brevo übernimmt Versand und Kontaktverwaltung. Das Free-Paket bietet laut Anbieter 300 E-Mail-Versendungen pro Tag und Speicher für bis zu 100.000 Kontakte. Nicht verbrauchte Tageskontingente werden nicht übertragen. Vor der Einrichtung die [aktuellen Paketgrenzen](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan) und das eigene Kontingent prüfen.

Für eine Kampagne mit 500 Empfängern reicht ein einmaliger Versand im Free-Paket nicht aus: Nach den ersten maximal 300 Nachrichten muss die Kampagne an einem weiteren Tag über Brevos **Requeue / Erneut in die Warteschlange stellen** fortgesetzt werden. Andere Versendungen können das verfügbare Tageskontingent reduzieren. Den ursprünglichen Versand fortsetzen, keine Kopie an die gesamte Liste schicken. Abschließend anhand des Kampagnenberichts prüfen, ob alle vorgesehenen zulässigen Empfänger verarbeitet wurden.

Wenn alle Empfänger am selben Tag erreicht werden müssen, ein dafür ausreichendes Versandpaket wählen. Paketkäufe sind kein Teil der lokalen Einrichtung.

## 2. Datenschutz und Kontozugriff prüfen

- Den für das konkrete Konto geltenden Auftragsverarbeitungsvertrag und die Vertragsunterlagen prüfen und intern dokumentieren. Aus dieser Anleitung folgt kein Status „bereits erledigt“.
- Zugriff auf zuständige Personen begrenzen und die verfügbaren Kontoschutzfunktionen verwenden. Keine Zugangsdaten oder Kontaktlisten ins Repository schreiben.
- Vor einem Import die Herkunft und vorhandenen Nachweise für die vorgesehenen Newsletter-Empfänger prüfen. Abgemeldete oder gesperrte Kontakte dürfen durch einen Import nicht wieder aktiviert werden.
- Datenschutzhinweise und Angaben zum Newsletter auf der Vereinswebsite prüfen. Offene Fragen vor einem Versand mit der zuständigen Person klären.

## 3. Absender-Domain authentifizieren

1. In Brevo die gewünschte Absender-Domain hinzufügen und den Absender einrichten.
2. Die aktuell im Konto verlangten DNS-Einträge beim DNS-Anbieter eintragen. Keine angenommenen SPF-, DKIM- oder DMARC-Werte aus Beispielen übernehmen und keine vorhandenen Mail-Einträge blind überschreiben.
3. Die erfolgreiche Authentifizierung in Brevo prüfen. Bei einer Testnachricht auch die Authentifizierungsergebnisse im Nachrichtenkopf kontrollieren.

Die genauen Werte liefert Brevo für das Konto: [Domain-Authentifizierung](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo).

## 4. Kontakte importieren

1. Berechtigte Kontakte aus dem bisherigen System exportieren. Die Exportdatei geschützt und außerhalb des Repositorys aufbewahren.
2. In Brevo unter Kontakte die Importfunktion öffnen und die Newsletter-Liste auswählen oder anlegen.
3. E-Mail auf das E-Mail-Attribut und Vorname auf das tatsächliche Attribut `FIRSTNAME` zuordnen. Die Vorlagen nutzen den Vornamen derzeit nicht; das Attribut bleibt für eine spätere Personalisierung erhalten.
4. Importvorschau, Zuordnung und Sperrstatus prüfen, dann importieren. Temporäre Exportdateien nach der geltenden internen Aufbewahrungspraxis behandeln.

## 5. Anmeldung mit Double Opt-In

1. In Brevo ein Anmeldeformular mit E-Mail als Pflichtfeld und optionalem Vornamen erstellen.
2. Double Opt-In, die Bestätigungsmail und die Ziel-Liste konfigurieren.
3. Den von Brevo bereitgestellten Einbettungscode an der gewünschten Stelle auf der Website einfügen.
4. Mit einer eigenen Testadresse den Ablauf prüfen: vor Bestätigung kein Newsletter-Empfang; nach Bestätigung richtiger Listenstatus und dokumentierte Bestätigung.

Die Vorlagen ersetzen weder das Formular noch dessen Bestätigungsmail. Die Live-Konfiguration muss im Konto erfolgen.

## 6. Ausgabe vorbereiten und importieren

Die drei gepflegten Vorlagen liegen neben dieser Datei:

| Datei | Zweck |
|---|---|
| `newsletter-1-monatsbericht.html` | Monatsbericht mit Berichten, Terminen, Spenden und Patenpferd |
| `newsletter-2-event-einladung.html` | Einladung mit Veranstaltungsdetails und Helferaufruf |
| `newsletter-3-digest.html` | Kompakte Zusammenfassung |

1. Eine Vorlage in eine neue Ausgabedatei kopieren und alle `[[MARKER]]` ersetzen; Details stehen in der [README](README.md).
2. `node preflight.mjs AUSGABE.html` ausführen. Fehler beheben und Hinweise prüfen.
3. In Brevo eine Vorlage oder Kampagne im HTML-Editor öffnen und den fertigen HTML-Inhalt importieren.
4. Absender, Betreff und Vorschautext in Brevo setzen. Vorschautext und HTML-Preheader aufeinander abstimmen.
5. In der Brevo-Vorschau und in echten Testmails die Ausgabe prüfen.

`{{ unsubscribe }}` erzeugt die Abmeldung; `{{ mirror }}` erzeugt den Browser-Link. Diese Variablen nicht durch feste Adressen ersetzen. Die Anrede ist fest; als einzige Personalisierung wäre `{{ contact.FIRSTNAME }}` erlaubt. Die [Brevo-Dokumentation](https://help.brevo.com/hc/en-us/articles/4402386448530--Manual-Personalize-your-messages-with-dynamic-content-Brevo-Template-Language) beschreibt die Variablen.

## 7. Freigeben, versenden und abschließen

1. Die [Versandcheckliste](VERSANDCHECKLISTE.md) einschließlich Abmeldeprüfung durchführen.
2. Freigabe, Dateiname, Kampagnen-ID, Betreff, Termin und Zeitzone im [Versandprotokoll](VERSANDPROTOKOLL.md) festhalten. Für lokale Termine gilt Europe/Berlin; die Kontozeitzone prüfen.
3. Richtige Liste und ausgeschlossene Kontakte kontrollieren. Den tatsächlichen Versand ausschließlich in Brevo auslösen oder planen.
4. Bei Tageslimit die ursprüngliche Kampagne an den Folgetagen fortsetzen und dokumentieren.
5. Kampagnenbericht auf Versandabschluss, Bounces und Abmeldungen prüfen. Sperren beibehalten. Erst danach den Status auf abgeschlossen setzen.

Öffnungen und Klicks sind zusätzliche Kennzahlen; sie belegen nicht, dass alle vorgesehenen Empfänger die Nachricht erhalten haben.
