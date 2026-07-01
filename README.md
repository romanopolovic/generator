# Modern Invoice Studio

Moderan statički sajt za generaciju vlastitih računa / proforma dokumenata, spreman za Netlify deployment.

## Važno

Ovaj projekat je napravljen za **legalnu poslovnu upotrebu** i **vlastiti brend**. Ne treba ga koristiti za imitiranje službenih računa trećih strana ili za obmanu.

## Funkcije

- live pregled računa
- moderan crno-plavi UI
- unos prodavača, kupca i stavki proizvoda
- automatski obračun subtotal / dostava / popust / porez / ukupno
- print / save as PDF kroz browser
- localStorage čuvanje podataka
- spremno za Netlify bez build procesa

## Pokretanje lokalno

Dovoljno je otvoriti `index.html` u browseru.

Ako želiš local server:

```bash
python3 -m http.server 8080
```

Onda otvori `http://localhost:8080`

## Deploy na Netlify

### Opcija 1: Drag & Drop
1. Otvori Netlify.
2. Kreiraj novi site.
3. Prevuci kompletan folder projekta.
4. Site je odmah online.

### Opcija 2: Git deploy
1. Pushaj fajlove na GitHub.
2. U Netlify spoji repository.
3. Build command ostavi prazno.
4. Publish directory postavi na `.`

## Fajlovi

- `index.html` — struktura aplikacije
- `styles.css` — dizajn
- `script.js` — logika forme, preview i obračun
- `netlify.toml` — osnovna Netlify konfiguracija
