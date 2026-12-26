# Fixili · Tunisia

A bilingual college demo for finding, offering and booking home services. The interface uses navy, turquoise and mint from the supplied logo, a Sidi Bou Said illustration and a darker violet swipe deck. Plain HTML, CSS and JavaScript keep the whole demo portable. Browser localStorage holds the sample accounts and changes, so there is no database setup, build step, package installation or online dependency.

## Start on your laptop

1. Extract the entire ZIP. Keep the public folder next to index.html.
2. Open **index.html** in Chrome or Edge. Allow local browser storage.
3. Choose **Log in** → **Client** under Quick demo login. Use the profile menu to log out and switch roles.

The separate standalone **index.html** download contains the same demo with assets embedded. Download it and open it directly in a browser. It is independent of the editable files.

## Show it on a phone

For reliable mobile browser behavior, connect both devices to the same trusted Wi-Fi. With Python 3 installed, open a terminal in the extracted folder containing index.html and run

```sh
python -m http.server 8000
```

On Windows you can also use `py -m http.server 8000`. On macOS or Linux use `python3` if needed. On your laptop open http://localhost:8000. For the phone, use the laptop’s Wi-Fi IPv4 address instead of localhost, for example http://192.168.1.23:8000. On Windows, find the Wi-Fi IPv4 address with `ipconfig`. Stop the server with Ctrl+C. Campus Wi-Fi may block connections between devices.

**Each browser and origin has its own data.** Keep the entire booking walkthrough in the same browser tab at the same address. Refreshing preserves data. Switching files, ports, devices or browsers may load a separate demo.

## Test accounts

All 73 accounts use **fixili** as the password. Enter eight digits with or without +216. Quick login opens the first client, the plumber or the admin.

| Account | Role / service | Phone |
| --- | --- | --- |
| Client Test 1 | Client | +216 20 123 005 |
| Client Test 2 | Client | +216 55 123 006 |
| Mohamed Ben Salah | Technician · Plumber | +216 24 123 001 |
| Aymen Jebali | Technician · Electrician | +216 52 123 002 |
| Rim Mejri | Technician · Cleaner | +216 95 123 003 |
| Walid Trabelsi | Technician · Painter | +216 44 123 004 |
| Fixili Admin | Admin | +216 99 123 007 |

The names and numbers are fictional examples. Do not call them. Use invented information for new accounts.

## Three-minute class walkthrough

1. Show FR and EN, then log in as Client Test 1. Search for Tunis, try a rating filter, save a card and browse its photos. Select a rating to read reviews.
2. Reset the filters. Enter Swipe Mode. Drag left to skip or use X. Restart the deck by exiting and reopening. On Mohamed's card, drag right or click the heart. The left and right arrow keys also work. The heart in normal browsing saves an offer.
3. Describe a leaking tap, try Use my location, choose a date and time, and submit. The request is Pending.
4. Log out through the initials menu. Quick login as Technician opens Mohamed. Accept the job in Requests. Try Offer a service with comma-separated cities, free-text availability, optional prices and one or more photos. Use the files in public/uploads for a quick example.
5. Return as Client Test 1. Open My requests, rate the accepted job and check the updated average. Submit a report through the profile menu.
6. Switch to Admin to dismiss the report or ban the reported user. **Admin → initials → Reset demo** clears all local changes, including new accounts, photos and bans. The chosen language remains.

## Managing several offers

Select a suggestion or type your speciality directly into the same field at signup or on any offer. Custom specialities display a red NEW badge. Each offer can have a different speciality. Clients can search for its name or select it in Filters. Use Add another offer to publish again. A job, its price or both can be omitted. Missing prices appear as a request for a quote. Travel charges are separate. Removing an offer clears it from discovery and favorites while keeping existing requests and reviews. Changes are saved in this browser only.

## What works and what is simulated

- Working locally — registration, phone login, language preference, filters, saved offers, carousels, swiping, offer creation, photo previews, request status changes, one rating per accepted request, written reviews, reports, dismissal, bans and reset.
- Simulated — Use my location copies the profile address with a demo label. Prices and distance fees are informational. Availability is descriptive. Requests do not reserve time slots. User-entered content remains in its original language.
- Local only — no server authentication, synchronization, payments, email, real maps or external APIs. Demo passwords are stored in plain text. Use test data only. Storage capacity varies by browser. Upload up to four JPG, PNG or WebP images per offer, each at most 8 MB before resizing.
- Each of the seven built-in services has 10 technicians. V4 adds the new profiles to older saves without resetting them. Each technician has a distinct portrait. Some sample work photos are shared within a trade. The sample reviews are fixtures. The inbox starts empty.

## Source guide

| Path | Purpose |
| --- | --- |
| index.html | Page shell and script loading order |
| style.css | Responsive layout, components and animation |
| app.js | Navigation, views, gestures, forms and persistence |
| translations.js | English and French interface text |
| seed.js | Initial accounts, services, prices and reviews |
| public/logo.webp | Supplied brand artwork |
| public/tunis.webp | Generated Tunisian illustration |
| public/uploads/ | Generated local sample photos |
| public/icons.js | Lucide SVG paths |
| public/font.woff2 | Manrope variable font |
| public/*-license.txt | Font and icon licenses |

Edit seed.js and reset the demo to see changed fixtures. Edit the separate source files for development. The single-file download is a snapshot.


## Additional V4 demo logins

Password for all accounts is **fixili**.

| Name | Service | Phone |
|---|---|---|
| Karim Hammami | plumber | +216 27 701 000 |
| Slim Mansour | plumber | +216 47 701 097 |
| Fathi Kacem | plumber | +216 57 701 194 |
| Aziz Mabrouk | plumber | +216 97 701 291 |
| Hatem Gharbi | plumber | +216 27 701 388 |
| Bilel Ayari | plumber | +216 47 701 485 |
| Mahdi Cherif | plumber | +216 57 701 582 |
| Riadh Abidi | plumber | +216 97 701 679 |
| Yassine Ben Ali | plumber | +216 27 701 776 |
| Oussama Dridi | electrician | +216 47 701 873 |
| Sami Chaabane | electrician | +216 57 701 970 |
| Firas Bouazizi | electrician | +216 97 702 067 |
| Khalil Ben Salem | electrician | +216 27 702 164 |
| Nizar Souissi | electrician | +216 47 702 261 |
| Adel Brahmi | electrician | +216 57 702 358 |
| Amine Bouslama | electrician | +216 97 702 455 |
| Anis Chebbi | electrician | +216 27 702 552 |
| Marwen Guesmi | electrician | +216 47 702 649 |
| Hela Ben Amor | cleaner | +216 57 702 746 |
| Ines Saidi | cleaner | +216 97 702 843 |
| Sana Gharbi | cleaner | +216 27 702 940 |
| Nour Toumi | cleaner | +216 47 703 037 |
| Sarra Zidi | cleaner | +216 57 703 134 |
| Olfa Jouini | cleaner | +216 97 703 231 |
| Leila Khelifi | cleaner | +216 27 703 328 |
| Hanen Hajri | cleaner | +216 47 703 425 |
| Meriem Ben Ahmed | cleaner | +216 57 703 522 |
| Ahmed Nasri | painter | +216 97 703 619 |
| Lotfi Hamdi | painter | +216 27 703 716 |
| Ilyes Mejri | painter | +216 47 703 813 |
| Sofiene Belhaj | painter | +216 57 703 910 |
| Rayen Jaziri | painter | +216 97 704 007 |
| Hamza Rekik | painter | +216 27 704 104 |
| Wassim Debbabi | painter | +216 47 704 201 |
| Kais Haddad | painter | +216 57 704 298 |
| Malek Chouchane | painter | +216 97 704 395 |
| Houssem Karray | mechanic | +216 27 704 492 |
| Nabil Jlassi | mechanic | +216 47 704 589 |
| Foued Bouzid | mechanic | +216 57 704 686 |
| Skander Mami | mechanic | +216 97 704 783 |
| Ridha Ben Youssef | mechanic | +216 27 704 880 |
| Seif Oueslati | mechanic | +216 47 704 977 |
| Tarek Guizani | mechanic | +216 57 705 074 |
| Moez Laabidi | mechanic | +216 97 705 171 |
| Montassar Kefi | mechanic | +216 27 705 268 |
| Ala Khemiri | mechanic | +216 47 705 365 |
| Rami Gara | handyman | +216 57 705 462 |
| Moncef Ben Romdhane | handyman | +216 97 705 559 |
| Youssef Baccouche | handyman | +216 27 705 656 |
| Hakim Amri | handyman | +216 47 705 753 |
| Ali Sassi | handyman | +216 57 705 850 |
| Hedi Zoghlami | handyman | +216 97 705 947 |
| Ghazi Bouchoucha | handyman | +216 27 706 044 |
| Saber Hajji | handyman | +216 47 706 141 |
| Omar Mbarek | handyman | +216 57 706 238 |
| Chokri Ben Said | handyman | +216 97 706 335 |
| Emna Belkacem | babysitter | +216 27 706 432 |
| Maissa Triki | babysitter | +216 47 706 529 |
| Farah Helali | babysitter | +216 57 706 626 |
| Rania Chatti | babysitter | +216 97 706 723 |
| Amal Ben Aissa | babysitter | +216 27 706 820 |
| Marwa Khalfallah | babysitter | +216 47 706 917 |
| Yosra Ferchichi | babysitter | +216 57 707 014 |
| Aya Kallel | babysitter | +216 97 707 111 |
| Dorra Jebali | babysitter | +216 27 707 208 |
| Chaima Hamza | babysitter | +216 47 707 305 |
