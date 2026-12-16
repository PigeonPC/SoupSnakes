# SoupSnakes – Kravspecifikation

**Version:** 2.0 – 16. december 2026  
**Status:** Opdateret efter udvikling af eksamensversionen. Dokumentet skelner mellem implementeret funktionalitet, kendte begrænsninger og fremtidige udvidelser.

## 1. Formål og målgruppe

SoupSnakes er en privat mobilapp til et par, som samler fælles noter, lister, idéer og planer ét sted. To brugere skal kunne organisere og opdatere fælles indhold fra hver sin telefon.

Eksamensversionen er afgrænset til noter og lister med fælles adgang, tags og realtidssynkronisering. Appen er et udgangspunkt for videreudvikling efter eksamen.

## 2. Funktionelle krav og status

### FR-01 – Brugere og adgang (implementeret)

- To separate, manuelt oprettede brugerkonti med e-mail og adgangskode.
- Login og logout via Firebase Authentication. Login bevares mellem appstarter via AsyncStorage.
- Begge brugere har adgang til ét fælles rum og dets noter, listeelementer og tags.
- Firestore Security Rules kontrollerer både autentifikation og medlemskab, ikke kun adgang gennem brugergrænsefladen.
- Medlemslisten og brugernes visningsnavne administreres manuelt. Alt noteindhold er fælles.

### FR-02 – Noter (implementeret)

- Oprettelse, læsning, redigering og sletning af noter.
- En note har en obligatorisk titel, valgfri brødtekst, listeelementer og nul eller flere tags. Der er ingen faste notetyper.
- Titel og brødtekst gemmes manuelt med Save note eller Save changes.
- En note oprettes med titel og brødtekst, hvorefter brugeren sendes til notedetaljerne, hvor tags og listeelementer kan tilføjes.
- Før sletning af en note skal brugeren bekræfte handlingen og informeres om, at noten slettes for begge brugere.

### FR-03 – Afkrydsningslister (implementeret)

- Tilføjelse, afkrydsning, redigering og sletning af individuelle listeelementer.
- Enter gemmer nye listeelementer og bevarer fokus, så brugeren kan fortsætte med at skrive.
- Et langt tryk på et listeelement åbner redigering af teksten.
- Afkrydsede elementer vises med overstregning og beholder deres placering.
- Alle listeændringer gemmes og synkroniseres separat fra manuel gemning af notens titel og brødtekst.

### FR-04 – Tags (implementeret)

- Fælles tags oprettes, omdøbes, farvelægges og slettes på tagadministrationsskærmen, som åbnes fra noteoversigten.
- En note kan have nul, ét eller flere tags. Eksisterende tags tilknyttes eller fjernes fra notedetaljerne.
- Tags har navn og en farve fra appens palette. Navne kan indeholde emojis.
- Omdøbning og farveændring slår igennem på alle noter, der er tilknyttet tagget.
- Ved almindelig tagsletning fjernes taggets ID fra de relevante noter, uden at noterne slettes.
- Samtidig global tagsletning og tilknytning har en kendt begrænsning; se DATA_MODEL.md.

### FR-05 – Oversigt, søgning og sortering (implementeret)

- Brugerens fælles noter vises i en oversigt med tagfiltre.
- Der kan filtreres efter ét tag ad gangen og søges uden forskel på store og små bogstaver.
- Søgning omfatter notens titel og brødtekst, ikke listeelementer.
- Noterne sorteres som udgangspunkt efter senest redigeret på serveren.
- Nye noter kan oprettes fra noteoversigten.

### FR-06 – Favoritter (udskudt)

Individuelle favoritter var en oprindelig idé, men er ikke implementeret i eksamensversionen. Datamodellen reserverer feltet favoritedBy til senere brug.

### FR-07 – Billeder (udskudt)

Billedvedhæftninger, billedvalg, kamera og Firebase Storage er ikke implementeret i eksamensversionen. Datamodellen reserverer feltet imagePaths til senere brug.

### FR-08 – Noteinformation (implementeret)

- Visningsnavn, dato og tidspunkt for oprettelse og seneste redigering vises diskret under Delete note.
- Visningsnavnet hentes fra brugerens Firestore-dokument ud fra UID.
- Der findes ikke en fuld ændringshistorik.

### FR-09 – Gemning og synkronisering (implementeret)

- Oprettelse og titel-/tekstredigering gemmes manuelt; listeelementer og tagtilknytninger gemmes straks.
- Ændringer synkroniseres via Firestore-listeners uden manuel opdatering.
- Notedetaljerne viser gemmestatus og advarer ved navigation væk fra ugemte titel-/tekstændringer.
- Appen forudsætter internetforbindelse. Der er ikke udviklet et særskilt offlinesystem.
- Ugemte ændringer på selve oprettelsesskærmen er ikke beskyttet af en tilsvarende advarsel i denne version.

## 3. Ikke-funktionelle krav

| ID | Område | Krav og løsning |
|---|---|---|
| NFR-01 | Brugervenlighed | Overskuelige noter, tydelige gemmestater, tagfiltre og side-/skærmnavigation. |
| NFR-02 | Design | Sammenhængende retroinspireret udtryk med varme baggrundsfarver, farverige modulkort, afrundede kanter, Lilita One og egen kiwi-maskot. |
| NFR-03 | Sikkerhed | Kun autoriserede medlemmer må tilgå fælles data. Reglerne håndhæves i Firestore og versionsstyres i firestore.rules. |
| NFR-04 | Dataintegritet | Uafhængige ændringer gemmes på felt-/elementniveau, og tagtilknytninger ændres med array-operationer. Samtidige ændringer af samme felt håndteres efter seneste servergennemførte ændring. |
| NFR-05 | Fejlhåndtering | Fejlbeskeder, indlæsningstilstande og visuel gemmestatus. |
| NFR-06 | Mobiltilpasning | Tastaturhåndtering og scrolling er tilpasset og afprøvet på fysisk Android-mobil. |
| NFR-07 | Kodeorganisering | Skærme, genanvendelige komponenter, navigation, services og tema adskilles efter ansvar. |
| NFR-08 | Vedligeholdelse | Konsistent navngivning, fælles farver og enkle React Native-komponenter. |
| NFR-09 | Faglig forståelse | Koden skal kunne forklares med udgangspunkt i undervisningens principper. |
| NFR-10 | Udvidelighed | Forsiden og navigationen forbereder senere moduler uden at implementere deres datalogik. |
| NFR-11 | Platform | Eksamensversionen demonstreres på Android via Expo Go. En selvstændig APK er ikke et krav for denne version. |

## 4. Afgrænsning og videreudvikling

Forsiden viser de fire planlagte moduler Notes, Calendar, Map og Photos. Kun Notes har funktionalitet; de tre øvrige er placeholders.

Følgende er uden for den aktuelle eksamensafgrænsning:

- Favoritter, billeder, kamera og fotoalbums.
- Kalender, kort, oplevelser og øvrige selvstændige moduler.
- Tags og listeelementer før første gemning af en ny note.
- Brugeroprettelse, invitationer og flere fælles rum.
- Avanceret tekstformatering, drag-and-drop, underpunkter, dark mode og tilpasbare temaer.
- Ændringshistorik, papirkurv, notifikationer og avanceret offlinefunktionalitet.
- Selvstændig installation og offentlig distribution.

## 5. Fagligt fundament og teknologier

Implementeret med JavaScript, React Native, Expo (SDK 58 ifølge package.json), React Navigation, Firebase Authentication, Cloud Firestore, StyleSheet og Git/GitHub. AsyncStorage bruges til auth-persistens, Lucide til ikoner, React Native SVG til maskotten og Expo Font til typografi.

| Pensumområde | Anvendelse |
|---|---|
| Components, props, TextInput og eventhandling | Skærme, Checklist, TagPicker og brugerinteraktion |
| StyleSheet og layout | Fælles visuel identitet og mobilvisning |
| useState og useEffect | Lokal tilstand, live-opdateringer og oprydning af listeners |
| Navigation | Drawer og stack-navigation |
| Firebase CRUD og onSnapshot | Persistens og realtidssynkronisering |
| Firebase Login | Separate brugerkonti |

Fælles rum, medlemskontrol, underliggende listeelementer, tagrelationer, atomiske opdateringer og samtidighedsprincipper er projektspecifikke udvidelser af undervisningens grundprincipper.

### Kilder i projektet

- Mobile Development React Native Exam.pdf: eksamensform og faglige emner.
- Mobiludvikling React Native efterår 2026.pdf: bl.a. uge 38–40, 43 og 47.
- Firebase CRUD.pdf: CRUD og onSnapshot.
- 8 Login.pdf: Firebase Authentication.
- Jon_Eikholm_21_React_Native_kodeeksempler.pdf: komponenter, state, navigation og Firebase.

## 6. Afsluttende afprøvning

Appen er afprøvet på fysisk Android-mobil og Android Studio-emulator under udviklingen. Den afsluttende manuelle gennemgang omfatter almindelig CRUD, synkronisering, listeelementer, tagadministration, søgning, noteinformation og sletning. Rules Playground blev brugt til at kontrollere get og delete på en note for uautentificeret bruger, ikke-medlem og medlem. Samtidig tilknytning af forskellige tags blev også afprøvet.

Der er ikke etableret en automatiseret testsuite eller foretaget en udtømmende sikkerhedstest. Kendte begrænsninger fremgår af dette dokument og DATA_MODEL.md.
