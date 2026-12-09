# SoupSnakes – Kravspecifikation

**Version:** 1.0 – 9. december 2026  
**Status:** Aftalt afgrænsning før udvikling; enkelte detaljer afklares ved implementering.

## 1. Formål og målgruppe

SoupSnakes er en privat mobilapp til et par, som samler fælles noter, lister, idéer og planer ét sted. Appen skal gøre det nemmere at organisere hverdagen og samarbejde om fælles indhold fra to telefoner.

Eksamensprojektet afgrænses til noter og lister med fælles adgang og automatisk synkronisering. Appen udvikles med henblik på faktisk brug efter eksamen, men skal ikke realisere hele den langsigtede vision i første version.

## 2. Prioritering

- **Must:** Aftalt kernefunktionalitet, som vi sigter efter at have klar til eksamen.
- **Should:** Ønsket funktionalitet, når kernefunktionaliteten fungerer.
- **Could:** Valgfrie udvidelser, hvis tid og kompleksitet tillader det.
- **Won't:** Uden for den nuværende eksamensafgrænsning.

Prioriteringen er et udviklingsmål, ikke et krav fra underviseren om hver enkelt funktion. Ved tidsmangel revurderes omfanget eksplicit, frem for at nye funktioner tilføjes på bekostning af en stabil kerne.

## 3. Funktionelle krav (Must)

### FR-01 – Brugere og adgang

- To separate, manuelt oprettede brugerkonti.
- Begge brugere kan logge ind og ud og forblive logget ind mellem appstarter, medmindre sessionen udløber eller tilbagekaldes.
- Begge har adgang til det samme fælles rum og kan oprette, læse, redigere og slette fælles noter, tags, listeelementer og billedvedhæftninger.
- Uvedkommende, herunder andre eventuelt autentificerede brugere, må ikke have adgang til det fælles indhold.
- Alt noteindhold er fælles. Individuelle favoritter er en personlig præference, ikke private noter.

### FR-02 – Noter

- Brugerne kan oprette, se, redigere og slette noter.
- En note har en titel samt valgfri brødtekst, afkrydsningsliste, tags og billedvedhæftninger.
- En note kan kombinere tekst og liste uden valg af en fast notetype.
- Brødteksten står samlet over afkrydsningslisten. Der er ingen fri blokeditor.
- En eksisterende note kan udvides med fx listeelementer eller billeder.
- Før permanent sletning af en note skal brugeren bekræfte handlingen og informeres om, at noten slettes for begge brugere.

### FR-03 – Afkrydsningslister

- Brugerne kan tilføje, redigere og slette listeelementer.
- Brugerne kan afkrydse og fjerne afkrydsning af eksisterende elementer.
- Afkrydsede elementer vises med overstregning og beholder deres placering.
- Afkrydsninger synkroniseres mellem brugerne.

### FR-04 – Tags

- Tags oprettes af brugerne; der er ingen faste kategorier eller hierarkier.
- En note kan have nul, ét eller flere tags. Samme note kan vises under flere tags uden at blive duplikeret.
- Brugerne kan oprette tags direkte fra en note, genbruge eksisterende tags samt tilknytte og fjerne tags.
- Et tag kan omdøbes på tværs af alle tilknyttede noter.
- Et tag kan slettes uden at slette noterne; taggets tilknytninger fjernes.
- Tags har navn og en farve fra en foruddefineret palette.
- Emojis kan indgå i taggets navn via telefonens almindelige tastatur. Ingen særskilt emoji-vælger.
- Tags er fælles for begge brugere.

### FR-05 – Oversigt, søgning og sortering

- Brugerne kan se alle noter samlet og få et overblik over eksisterende tags.
- Brugerne kan åbne eller filtrere efter ét tag og se tilknyttede noter.
- Brugerne kan søge efter noter.
- Noter sorteres som udgangspunkt efter senest redigeret (nyeste først).
- Det er muligt at oprette en ny note fra appens noteområde.

**Foreløbigt forslag:** Søgning omfatter titel, brødtekst og listeelementer. Det præcise søgeomfang er ikke særskilt bekræftet.

### FR-06 – Favoritter

- Brugerne kan markere og afmarkere noter som favoritter.
- Favoritter er individuelle og påvirker ikke den anden brugers favoritvalg.
- Hver bruger kan se en oversigt over sine egne favoritnoter.
- Favoritter bevares mellem appstarter.

### FR-07 – Billeder

- En note kan have nul, ét eller flere billeder.
- Brugerne kan tilføje billeder fra telefonens galleri, uploade dem til cloud-fillagring og vise dem i noten.
- Begge autoriserede brugere kan se billederne og slette individuelle billedvedhæftninger.
- Billeder er selvstændige vedhæftninger, ikke frit placerede blokke i brødteksten.
- Udviklingen kan begynde med ét billede ad gangen og udvides til flere billeder per note.
- Sletning skal håndtere tilhørende billedreferencer og filer, så de ikke bliver liggende utilsigtet. Dette er en nødvendig følge af billedsletning, ikke en ny brugerfunktion.

### FR-08 – Noteinformation

- Vis, hvem der oprettede noten, og hvornår den blev oprettet.
- Vis, hvem der senest redigerede noten, og hvornår den senest blev redigeret.
- Informationen vises diskret nederst i noten. Ingen separat informationsside eller fuld ændringshistorik.

### FR-09 – Gemning og synkronisering

- Oprettelse og almindelig redigering af noter gemmes manuelt med en Save-knap.
- Afkrydsning af allerede gemte listeelementer gemmes automatisk.
- Gemte ændringer i fælles indhold bliver automatisk synlige hos den anden bruger uden manuel opdatering.
- Gemte data bevares, når appen lukkes.
- Brugeren må ikke få indtryk af, at en ændring er gemt på serveren, hvis det ikke er tilfældet.
- Appen forudsætter internetforbindelse. Der er ikke krav om et særskilt offlinesystem.

## 4. Ikke-funktionelle krav

| ID | Område | Krav |
|---|---|---|
| NFR-01 | Brugervenlighed | Intuitiv navigation, overskuelig præsentation af noter og tags samt ensartede komponenter. |
| NFR-02 | Design | Sammenhængende visuel identitet og en brugergrænseflade tilpasset mobilbrug. Det konkrete design fastlægges separat. |
| NFR-03 | Sikkerhed | Kun de autoriserede brugere må kunne tilgå fælles data og billeder; adgang skal håndhæves på datasiden, ikke kun i brugergrænsefladen. |
| NFR-04 | Dataintegritet | Uafhængige ændringer må ikke utilsigtet overskrive hinanden. Håndtering af samtidige ændringer af samme indhold afklares ved datamodel og implementering. |
| NFR-05 | Fejlhåndtering | Forståelige fejlbeskeder ved fx manglende forbindelse, login- og gemmefejl samt relevante indlæsningstilstande. |
| NFR-06 | Responsivt layout | Brugergrænsefladen tilpasses forskellige Android-skærmstørrelser. |
| NFR-07 | Kodeorganisering | Koden opdeles efter ansvar; brugergrænseflade og dataadgang adskilles, hvor det er hensigtsmæssigt. |
| NFR-08 | Vedligeholdelse | Genanvendelige komponenter udskilles, navngivning og mappestruktur er konsistente, og unødig duplikering og abstraktion undgås. |
| NFR-09 | Faglig forståelse | Koden og strukturen skal være forståelige, så udvikleren kan forklare hver linje og begrunde sine valg til eksamen. |
| NFR-10 | Udvidelighed | Senere funktioner skal kunne tilføjes uden unødigt omfattende omskrivning. Der bygges ikke generiske systemer til fremtidige funktioner på forhånd. |
| NFR-11 | Platform | Appen skal fungere på Android og kunne demonstreres til eksamen, fx via Expo Go eller en selvstændig build. |

## 5. Ønskede udvidelser (Should)

- Tage billeder direkte med telefonens kamera.
- Et personligt og hyggeligt visuelt udtryk med gennemarbejdede tomme tilstande og visuel feedback ved brugerinteraktioner.

## 6. Valgfrie udvidelser (Could)

Funktionerne er ikke indbyrdes prioriterede og implementeres ikke, før de relevante kernefunktioner fungerer.

- Brugeroprettelse i appen, oprettelse af fælles rum, invitationskode og understøttelse af flere uafhængige par (en samlet mulig udvidelse).
- Drag-and-drop til ændring af listeelementers rækkefølge, swipe-gestures og animationer.
- Visning af antal afkrydsede elementer og nulstilling af alle afkrydsninger.
- Fuldskærmsvisning af billeder, valg af flere billeder samtidigt og ændring af billedrækkefølge.
- Arkivering af noter og alfabetisk sortering.
- Dark mode eller personlige temaer.
- Selvstændig installation på begge Android-telefoner via APK uden Expo Go.

Selvstændig installation er et ønsket langsigtet mål, ikke et eksamenskrav. Appen skal på længere sigt kunne fungere uden en udviklingscomputer, der står og kører.

## 7. Uden for eksamensprojektet (Won't)

- Kort og lokationer, kalender, fotoalbums, fælles minder og oplevelser, spil, økonomi, afstemninger og andre selvstændige fremtidige moduler.
- Private noter, faste kategorier, hierarkiske tags og samtidig filtrering efter flere tags.
- Avanceret tekstformatering, fri blokeditor, underpunkter i lister, avanceret billedredigering og videoer.
- Fuld ændringshistorik, papirkurv, gendannelse og aktivitets- eller push-notifikationer.
- Egentlig offlinefunktionalitet og særskilt synkroniseringssystem til offlineændringer.
- Offentlig udgivelse i en appbutik og iOS-specifik understøttelse.

## 8. Fagligt fundament

Projektet tager udgangspunkt i React Native-valgfagets undervisningsmateriale. Foreløbige teknologivalg fra projektinstruktionerne er React Native, Expo, JavaScript, React Navigation, Firebase Authentication, Cloud Firestore, Firebase Storage, StyleSheet og Git/GitHub. Disse er ikke en endelig arkitekturbeslutning.

| Pensumområde | Anvendelse |
|---|---|
| Text, TextInput, Button, event handling | Input og brugerinteraktion |
| Components, props, styling, layout | Genanvendelig og sammenhængende brugergrænseflade |
| useState, useEffect, lister | Lokal tilstand, dataopdateringer og noteoversigter |
| Navigation | Bevægelse mellem appens sider |
| Firebase CRUD og push-opdateringer | Persistens og synkronisering |
| Firebase Login | Separate brugerkonti og adgangsstyring |
| Firebase Storage og billedvalg | Billedvedhæftninger |
| Kamera, gestures og animation | Mulige udvidelser |

Den fælles adgang, tags, kombinerede noter, individuelle favoritter og flere billeder bygger videre på undervisningens grundprincipper. De er ikke præsenteret som færdige løsninger fra undervisningen.

### Kilder i projektet

- *Mobile Development React Native Exam.pdf*, s. 1–2: eksamensform, faglige emner og krav om forståelse af egen kode. Ingen skriftlig rapport påkrævet ifølge vejledningen.
- *Mobiludvikling React Native efterår 2026.pdf*, uge 36–40, 43–45, 47 og læringsmål: noter, navigation, cloud-database, fillagring, login, distribution, gestures og velorganiseret kode.
- *Firebase CRUD.pdf*, s. 1–3: CRUD og `onSnapshot`; s. 4–6: billedvalg og Storage.
- *8 Login.pdf*, s. 1–2: Firebase Authentication og individuelle notesamlinger som fagligt udgangspunkt.
- *Jon_Eikholm_21_React_Native_kodeeksempler.pdf*: komponenter, props, state, navigation, billeder og Firebase.
- *Alle RN videoer.pdf* og *RN Gesture & animation.pdf*: oversigt og eksempler til eventuelle udvidelser.
- Beslutninger 01–15 fra projektets kravspecifikationssamtale, 9. december 2026.

## 9. Afklaring og næste trin

Der er endnu ikke skrevet kode eller fastlagt datamodel, arkitektur, skærmbilleder eller endelige teknologiversioner. Dokumentet beskriver krav, ikke implementerede funktioner.

Følgende detaljer skal afklares, når de bliver relevante, uden at de bliver anledning til nye lange planlægningsrunder:

- Præcis datamodel, adgangsregler og håndtering af samtidige ændringer, herunder automatisk afkrydsning under manuel redigering.
- Validering af noter og tags (fx tomme titler, dubletter, store/små bogstaver) og præcist søgeomfang.
- Billedhåndtering, uploadfejl og eventuelle størrelsesgrænser. Firebase Storage-plan, omkostninger og kompatibilitet verificeres før opsætning.
- Endelig projektstruktur, navigation og et enkelt visuelt udgangspunkt.

**Næste trin:** Fastlæg en enkel datamodel for kernefunktionerne, aftal en grundlæggende projektstruktur og begynd derefter implementeringen. Detaljeret design og tekniske valg kan afklares løbende i takt med udviklingen.

**Administrativt:** Kursusplanen angiver eksamen 12.–15. januar 2027, godkendelse af projektemnet hos underviseren og en statusvideo med frist 4. december 2026. Det er ikke bekræftet i denne samtale, om disse administrative krav er håndteret. Afklar dem efter behov.
