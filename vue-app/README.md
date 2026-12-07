# NOVA – Online-Shop (Vue 3)

Projekt im Modul **Web-Technologien**, Hochschule Harz, WiSe 2026/27
Team: Max Mustermann & Erika Musterfrau

NOVA ist ein kleiner Online-Shop mit Produktkatalog, Kategorien, Deals und Warenkorb.
Produkte lassen sich über Dialogfenster hinzufügen, bearbeiten und löschen. Katalog und
Warenkorb werden im Local Storage des Browsers gespeichert.

---

## Inbetriebnahme

### 1. Voraussetzungen

| Software | Version | Prüfen mit |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) | 22.18 oder neuer (empfohlen: aktuelle LTS 24) | `node --version` |
| npm | wird mit Node.js installiert | `npm --version` |
| Browser | aktueller Chrome, Edge, Firefox oder Safari | – |

Eine Internetverbindung wird nur für `npm install` benötigt. Die Anwendung selbst lädt keine
externen Ressourcen.

### 2. Projekt öffnen

Den Projektordner entpacken bzw. herunterladen und im Terminal in den Ordner `vue-app` wechseln:

```sh
cd Project-Web/vue-app
```

### 3. Abhängigkeiten installieren

```sh
npm install
```

### 4. Anwendung starten (Entwicklungsserver)

```sh
npm run dev
```

Anschließend die im Terminal angezeigte Adresse im Browser öffnen
(standardmäßig <http://localhost:5173/>). Beenden mit `Strg + C`.

### 5. Optional: Produktionsversion bauen und ansehen

```sh
npm run build     # Typprüfung + Build nach ./dist
npm run preview   # startet die gebaute Version, standardmäßig http://localhost:4173/
```

Da die Anwendung relative Pfade und Hash-Routing (`#/shop`) verwendet, funktioniert der
Inhalt von `dist/` auf jedem statischen Webserver und in jedem Unterordner.

### 6. Optional: Tests

```sh
npm run test:unit -- --run   # Unit-Tests (Vitest)
npx playwright install       # einmalig: Browser für die End-to-End-Tests laden
npm run test:e2e             # End-to-End-Tests (Playwright)
```

### Häufige Probleme

| Problem | Lösung |
| --- | --- |
| `npm` wird nicht gefunden | Node.js installieren und das Terminal neu öffnen. |
| Fehler „Unsupported engine“ beim Installieren | Node.js auf Version 22.18 oder neuer aktualisieren. |
| Port 5173 ist belegt | Vite wählt automatisch den nächsten freien Port – die Adresse steht im Terminal. |
| Alte bzw. fehlerhafte Daten werden angezeigt | In den Entwicklertools des Browsers unter *Application → Local Storage* die Einträge `nova-products` und `nova-cart` löschen und die Seite neu laden. |

---

## Bedienung (Kurzüberblick)

| Bereich | Funktion |
| --- | --- |
| Startseite | Klick auf „Shop entdecken“ öffnet den Shop. |
| Navigation | Home, Shop, Categories, Deals. Unter 640 px Breite über das ☰-Menü. |
| Shop | „+ Neues Produkt“, „Bearbeiten“ und „Produkt entfernen“ öffnen jeweils ein Dialogfenster. |
| Warenkorb | Mengen ändern, Artikel entfernen, Bestellung abschließen. |
| Darstellung | Umschalten zwischen den Themes Quartz (hell), Onyx (dunkel) und Bismuth. |

## Umsetzung der Anforderungen

| Anforderung | Umsetzung |
| --- | --- |
| 1. UI-Elemente | Texte, Buttons, Bilder (Logo, eigene SVG-Produktillustrationen), Badges |
| 2. Formulare/Dialoge | `ModalDialog.vue`: Hinzufügen, Bearbeiten und Löschen (mit Bestätigung) |
| 3. Persistenz | Pinia-Store `src/stores/products.ts` speichert Katalog und Warenkorb im Local Storage und validiert die Daten beim Laden |
| 4. Navigation | Vue Router mit Hash-History, responsives Hamburger-Menü |
| 5. Urheber*innen | Footer der Shop-Seite mit Team und Quellennachweisen |

## Projektstruktur

```text
vue-app/
├── src/
│   ├── assets/             Logo, eigene SVG-Produktillustrationen, globale Styles
│   ├── components/
│   │   ├── ShopFront.vue   Shop-Oberfläche (Navigation, Produkte, Dialoge, Footer)
│   │   ├── ShopFront.css   Design-System mit den Themes Quartz, Onyx und Bismuth
│   │   └── ModalDialog.vue wiederverwendbares Dialogfenster
│   ├── router/index.ts     Routen
│   ├── stores/products.ts  Produkte, Warenkorb, Local Storage
│   └── views/              Willkommensseite und Shop-Seite
└── e2e/                    End-to-End-Tests
```

## Quellennachweise

- NOVA-Logo: eigene Gestaltung
- Produktillustrationen: eigene SVG-Grafiken (`src/assets/products/`)
- Technologien: [Vue 3](https://vuejs.org/), [Pinia](https://pinia.vuejs.org/),
  [Vue Router](https://router.vuejs.org/), [Vite](https://vite.dev/)
