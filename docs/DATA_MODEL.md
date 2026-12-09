# SoupSnakes – Datamodel

**Version:** 1.0 – 9. december 2026  
**Status:** Beslutning 01–06 vedtaget. Datamodel klar som grundlag for udvikling; implementering og sikkerhedsregler er endnu ikke på plads.  
**Grundlag:** `REQUIREMENTS.md`, version 1.0.

## 1. Beslutninger

| ID | Beslutning | Begrundelse |
|---|---|---|
| DM-01 | Separate brugere og ét fælles rum | Fælles adgang og mulighed for senere udvidelse uden at bygge et invitationssystem nu. |
| DM-02 | Én fleksibel notemodel | Tekst, liste, tags og billeder kan kombineres. Ingen faste notetyper. |
| DM-03 | Listeelementer som subcollection | Uafhængige afkrydsninger og redigeringer uden at overskrive hele listen. |
| DM-04 | Selvstændige tagdokumenter og `tagIds` i noten | Tags kan genbruges og omdøbes centralt. |
| DM-05 | `favoritedBy` i noten | Individuelle favoritvalg uden ekstra collection. |
| DM-06 | `imagePaths` i noten og billedfiler i Storage | Følger undervisningens opdeling af tekstdata og filer. |

## 2. Firebase Authentication

To konti oprettes manuelt med e-mail og adgangskode. Hver bruger får et unikt `uid`. Authentication håndterer login og legitimationsoplysninger. Firestore indeholder ikke adgangskoder eller en ekstra kopi af e-mailadresserne.

## 3. Cloud Firestore

```text
users/                          (collection)
  {uid}                         (document)

rooms/                          (collection)
  soupsnakes/                   (document)
    notes/                      (subcollection)
      {noteId}/                 (document)
        items/                  (subcollection)
          {itemId}              (document)
    tags/                       (subcollection)
      {tagId}                   (document)
```

Klammer angiver pladsholdere for ID'er. `soupsnakes` er ID'et på det ene manuelt oprettede rum. Firestore genererer note-, item- og tag-ID'er. Brugerdokumentets ID er brugerens Authentication-UID. Dokument-ID'er gemmes ikke dobbelt som felter.

### User – `users/{uid}`

| Felt | Type | Formål |
|---|---|---|
| `displayName` | String | Navn til visning af bruger og noteinformation. |

### Room – `rooms/soupsnakes`

| Felt | Type | Formål |
|---|---|---|
| `name` | String | Rummets navn. |
| `memberIds` | Array of strings | UID'er på de to autoriserede brugere. |

Rummet og medlemslisten administreres manuelt. Ingen roller, invitationer eller flere rum implementeres nu.

### Note – `rooms/soupsnakes/notes/{noteId}`

| Felt | Type | Formål |
|---|---|---|
| `title` | String | Notens titel. |
| `text` | String | Valgfri brødtekst. |
| `tagIds` | Array of strings | ID'er på tilknyttede tagdokumenter. |
| `favoritedBy` | Array of strings | UID'er på brugere, der har valgt noten som favorit. |
| `imagePaths` | Array of strings | Fuld sti til hver billedfil i Storage. |
| `createdBy` | String | Opretterens UID. |
| `createdAt` | Timestamp | Oprettelsestidspunkt. |
| `updatedBy` | String | Seneste redaktørs UID. |
| `updatedAt` | Timestamp | Seneste redigeringstidspunkt. |

Valgfri brødtekst og arrays initialiseres som henholdsvis `""` og `[]`. Listeelementer ligger i `items`, ikke i et array på noten. Ved oprettelse sættes begge brugerfelter til opretterens UID og begge tidsfelter til serverens tidspunkt. Oprettelsesfelter ændres ikke ved redigering. Brug `serverTimestamp()` til tidsfelterne.

### List item – `rooms/soupsnakes/notes/{noteId}/items/{itemId}`

| Felt | Type | Formål |
|---|---|---|
| `text` | String | Listeelementets tekst. |
| `checked` | Boolean | Afkrydsningsstatus, som udgangspunkt `false`. |
| `position` | Number | Placering i listen, uafhængig af afkrydsning. |

Elementerne sorteres efter `position`. Fastlæg en stabil sekundær sortering efter dokument-ID ved samme position, så samtidige tilføjelser ikke giver forskellig rækkefølge på telefonerne. Den konkrete tildeling af positioner fastlægges ved implementering.

### Tag – `rooms/soupsnakes/tags/{tagId}`

| Felt | Type | Formål |
|---|---|---|
| `name` | String | Navn, eventuelt med emoji. |
| `color` | String | Farve fra den valgte palette, fx en hex-kode. |

Relationen mellem noter og tags er many-to-many. Noterne gemmer kun tag-ID'er, ikke navne eller farver. En omdøbning ændrer tagdokumentet alene. Ved tagsletning fjernes også ID'et fra alle relevante noter.

## 4. Firebase Storage

```text
rooms/soupsnakes/notes/{noteId}/{uniqueFileName}
```

Billedfiler gemmes i Storage med unikke filnavne. Firestore gemmer kun deres stier. Der er ingen separat billedcollection i første version. Både referencer og filer skal håndteres ved sletning. Storage og Firestore kan ikke indgå i samme atomiske Firestore-operation; håndter delvise fejl og oprydning særskilt.

## 5. Gemning, synkronisering og dataintegritet

- Brug `onSnapshot()` til relevante data, som i undervisningen, og afmeld listeners når de ikke længere bruges.
- Almindelig note- og listeredigering gemmes manuelt. Eksisterende listeelementers afkrydsning gemmes straks. Nye, endnu ikke gemte elementer er en del af kladden.
- Gem kun faktisk ændrede felter og elementer, ikke hele en forældet lokal kopi. Ved samtidige ændringer af samme felt gælder seneste servergennemførte ændring. Ingen avanceret konfliktfletning.
- Når et listeelement ændres, opdateres notens `updatedAt` og `updatedBy` atomisk sammen med elementet, fx med `writeBatch()`. Favoritændringer tæller ikke som redigering af noteindhold.
- Brug `arrayUnion()` og `arrayRemove()` til individuelle tilføjelser og fjernelser i arrays, så andre brugeres uafhængige ændringer bevares. Beregn ændringer i forhold til kladdens udgangspunkt ved manuel gemning; overskriv ikke hele arrayet.
- Ved sletning af en note skal dens `items` og billedfiler også fjernes. SDK'ets almindelige dokumentsletning fjerner ikke automatisk subcollections. Håndter samtidige tilføjelser og sletning, så data ikke genskabes utilsigtet eller efterlades. Vis først servergemning som gennemført, når den er bekræftet.
- Noter sorteres efter `updatedAt` faldende. Tag- og favoritvisninger kan filtreres efter medlemskab af de respektive arrays. Søgningens omfang og fremgangsmåde er ikke fastlagt; titel/brødtekst kan filtreres lokalt ved små datamængder, mens søgning i listeelementer kræver yderligere læsninger eller en anden løsning.

## 6. Adgangsstyring

- Firestore og Storage skal kontrollere autentifikation og medlemskab af rummet. Login alene er ikke nok.
- Klienter må ikke ændre rummets medlemsliste eller selv tildele sig adgang. Begge medlemmer skal kunne redigere og slette fælles indhold.
- Autoriserede medlemmer skal kunne læse de nødvendige profilnavne. Profiloprettelse/-redigering er ikke en brugerfunktion i første version.
- Favoritvalg må kun ændres for brugerens eget UID, også på datasiden. `favoritedBy` er synligt for begge medlemmer på databaseniveau; individuelle favoritter er ikke et krav om hemmeligholdelse.
- Regler skal beskytte oprettelsesmetadata, sikre gyldige bruger-ID'er ved redigering og forhindre skrivning af listeelementer under en slettet note. Konkret validering udarbejdes ved implementering.
- Storage-regler kan kontrollere medlemskab via Firestore. Brug ikke undervisningens åbne testregler i appen. Langlivede downloadlinks kan fungere som adgangsnøgler uden løbende kontrol af medlemskab; verificer derfor en passende autentificeret downloadmetode og React Native/Expo-kompatibilitet før billedimplementering.

## 7. Afgrænsning og åbne detaljer

Datamodellen fastlægger strukturen, ikke færdige sikkerhedsregler eller implementering. Følgende skal afklares, når de bliver relevante:

- Regler for validering af titler, tag-navne, farver og dubletter.
- Søgeomfang og implementering; særligt søgning i `items`.
- Afkrydsning under manuel redigering, redigering af et samtidigt slettet element og ensartet tildeling af positioner.
- Sikker sletning af tags/noter under samtidige ændringer, samt håndtering af delvist gennemført billedsletning/upload. Hvis nødvendigt kan mindre tekniske felter eller mekanismer tilføjes og dokumenteres.
- Firebase Storage-plan, omkostninger, autentificeret billedadgang, versionskompatibilitet og eventuelle størrelsesgrænser.
- De præcise Security Rules og kontrol af, at uvedkommende ikke kan tilgå data, samt at uafhængige ændringer bevares.

Ingen private noter, fremtidige moduler, invitationssystemer, avanceret offlinefunktionalitet eller historik indføres nu.

## 8. Fagligt fundament og kilder

Fra Jons undervisning:

- `Firebase CRUD.pdf`, s. 1–3: Firestore CRUD og `onSnapshot()`; s. 4–6: Storage og billedvalg.
- `8 Login.pdf`, s. 1–2: Firebase Authentication og individuelle notesamlinger.
- `Mobiludvikling React Native efterår 2026.pdf`, uge 38–40 og 43: cloud-database, synkronisering, fillagring, kamera og adgangsstyring.
- `Jon_Eikholm_21_React_Native_kodeeksempler.pdf`, s. 25–29: Firebase CRUD og Storage.

SoupSnakes' fælles rum, medlemskontrol, underliggende listeelementer, tagrelationer, individuelle favoritmarkeringer og konfliktprincipper er projektspecifikke udvidelser af undervisningen. De er ikke præsenteret som færdige løsninger hos Jon.

Supplerende officiel dokumentation:

- [Firestore: tilføjelse og opdatering af data](https://firebase.google.com/docs/firestore/manage-data/add-data)
- [Firestore: transaktioner og batched writes](https://firebase.google.com/docs/firestore/manage-data/transactions)
- [Firestore: sletning af data](https://firebase.google.com/docs/firestore/manage-data/delete-data)
- [Storage: adgangsregler](https://firebase.google.com/docs/storage/security/rules-conditions)
- [Storage: download af filer](https://firebase.google.com/docs/storage/web/download-files)

## 9. Næste trin

Gem `DATA_MODEL.md` sammen med `REQUIREMENTS.md` i projektet. Aftal en enkel projektstruktur og begynd derefter implementering. Ingen kode, Firebase-ressourcer eller adgangsregler er oprettet i denne planlægningsfase.
