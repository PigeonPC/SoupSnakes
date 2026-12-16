# SoupSnakes – Datamodel

**Version:** 2.0 – 16. december 2026  
**Status:** Opdateret til eksamensversionen. Firebase Authentication, Firestore-modellen og Security Rules er implementeret. Favoritter og billedvedhæftninger er reserveret til senere udvikling.  
**Grundlag:** REQUIREMENTS.md, version 2.0.

## 1. Beslutninger

| ID | Beslutning | Begrundelse |
|---|---|---|
| DM-01 | Separate brugere og ét fælles rum | Fælles adgang uden invitationssystem. |
| DM-02 | Én fleksibel notemodel | Titel, tekst, listeelementer og tags kan kombineres. |
| DM-03 | Listeelementer som subcollection | Uafhængige ændringer af enkelte elementer. |
| DM-04 | Selvstændige tagdokumenter og tagIds i noten | Tags kan genbruges og ændres centralt. |
| DM-05 | favoritedBy i noten | Reserveret til individuelle favoritter, ikke implementeret. |
| DM-06 | imagePaths i noten | Reserveret til senere billedvedhæftninger, ikke implementeret. |

## 2. Firebase Authentication

To brugerkonti oprettes manuelt med e-mail og adgangskode. Hver bruger får et unikt UID. Firebase Authentication håndterer login og legitimationsoplysninger. Login bevares mellem appstarter med AsyncStorage.

Firestore indeholder ikke adgangskoder eller en ekstra kopi af e-mailadresserne.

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

Klammer angiver pladsholdere for ID'er. soupsnakes er ID'et på det ene manuelt oprettede rum. Firestore genererer note-, item- og tag-ID'er. Brugerdokumentets ID er brugerens Authentication-UID. Dokument-ID'er gemmes ikke dobbelt som felter.

### User – `users/{uid}`

| Felt | Type | Formål |
|---|---|---|
| displayName | String | Navn til visning af bruger og noteinformation. |

### Room – `rooms/soupsnakes`

| Felt | Type | Formål |
|---|---|---|
| name | String | Rummets navn. |
| memberIds | Array of strings | UID'er på de to autoriserede brugere. |

Rummet og medlemslisten administreres manuelt. Klienten kan ikke ændre medlemslisten.

### Note – `rooms/soupsnakes/notes/{noteId}`

| Felt | Type | Formål |
|---|---|---|
| title | String | Obligatorisk notetitel. |
| text | String | Valgfri brødtekst. |
| tagIds | Array of strings | ID'er på tilknyttede tagdokumenter. |
| favoritedBy | Array (reserveret) | Tomt array til fremtidige individuelle favoritter. |
| imagePaths | Array (reserveret) | Tomt array til fremtidige billedreferencer. |
| createdBy | String | Opretterens UID. |
| createdAt | Timestamp | Oprettelsestidspunkt. |
| updatedBy | String | Seneste redaktørs UID. |
| updatedAt | Timestamp | Seneste redigeringstidspunkt. |

Tom brødtekst og tomme arrays initialiseres som henholdsvis en tom streng og []. Ved oprettelse sættes begge brugerfelter til opretterens UID og begge tidsfelter med serverTimestamp(). Oprettelsesmetadata må ikke ændres af klienten efter oprettelsen. Noteinformation viser navne fra users-collectionen og formaterer dato og tidspunkt fra tidsstemplerne.

### List item – `rooms/soupsnakes/notes/{noteId}/items/{itemId}`

| Felt | Type | Formål |
|---|---|---|
| text | String | Listeelementets tekst. |
| checked | Boolean | Afkrydsningsstatus, som udgangspunkt false. |
| position | Integer | Placering i listen, uafhængig af afkrydsning. |

Elementer sorteres efter position stigende med dokument-ID som sekundær sortering. Første element får position 0. Nye elementer får den sidste synlige positions værdi plus 1. Ved samtidige tilføjelser kan samme position forekomme; sekundær sortering sikrer ens rækkefølge på enhederne.

### Tag – `rooms/soupsnakes/tags/{tagId}`

| Felt | Type | Formål |
|---|---|---|
| name | String | Navn, maksimalt 40 tegn efter appens og reglernes validering. |
| color | String | Hex-farvekode, fx #79C9B9. |

Relationen mellem noter og tags er many-to-many. Noterne gemmer kun tag-ID'er, ikke navne eller farver. En omdøbning ændrer tagdokumentet alene.

## 4. Gemning og synkronisering

- Relevante data følges via onSnapshot(), og listeners afmeldes i useEffect-oprydning.
- Titel og brødtekst gemmes manuelt. Lokale kladder i NoteDetailScreen adskilles fra den seneste Firestore-note. Kun faktisk ændrede felter sendes til updateNote().
- Listeelementer gemmes straks ved tilføjelse, redigering, afkrydsning og sletning. Den tilhørende note opdateres med updatedBy og updatedAt i samme writeBatch().
- Tagtilknytninger gemmes straks med arrayUnion() og arrayRemove(), så en forældet lokal liste ikke overskriver uafhængige tagændringer.
- Ved opdatering af samme felt gælder seneste servergennemførte ændring. Der er ingen avanceret konfliktfletning.
- Noteoversigten sorteres efter updatedAt faldende. Lokal søgning omfatter titel og brødtekst; tagfiltrering sker via medlemskab af tagIds.
- Gemmehandlinger afventer Firestores svar, før de markeres som gennemført. Der findes ikke et særskilt offlinesystem.

### Sletning

- Ved sletning af en note læses noten i en transaction. Dens listeelementer hentes fra serveren og slettes sammen med noten. Listeændringer i appen opdaterer også noten, hvilket gør samtidige ændringer synlige som konflikt på det læste notedokument.
- Ved sletning af et tag findes de noter, hvis tagIds indeholder taggets ID. Tagreferencer fjernes, notemetadata opdateres, og tagdokumentet slettes i én writeBatch().
- Firestore fjerner ikke automatisk et dokuments subcollections ved almindelig dokumentsletning.

## 5. Adgangsstyring og validering

De aktuelle regler versionsstyres i firestore.rules og publiceres manuelt i Firebase Console.

- isRoomMember() kræver autentifikation og medlemskab af rooms/soupsnakes.
- Medlemmer kan læse og ændre fælles noter, tags og listeelementer. Rummets medlemsliste kan ikke ændres af klienten.
- Brugerdokumenter kan kun læses enkeltvis af medlemmer, hvis det ønskede bruger-ID er et medlem af rummet.
- Ved noteoprettelse kontrolleres feltnavne, datatyper, ikke-tom titel, tomme arrays og bruger-/tidsmetadata.
- Ved noteopdatering begrænses de ændrede felter med diff().affectedKeys(). Oprettelsesmetadata og reserverede felter kan ikke ændres.
- Tag-navne og hex-farveformat valideres. Designpaletten administreres i appen, ikke i Security Rules.
- Listeelementets felter, datatyper, ikke-tom tekst og ikke-negativ heltalsposition valideres.
- getAfter() kontrollerer ved listeændringer, at den tilhørende notes redigeringsmetadata opdateres i samme atomiske operation. Ved sletning kan forældrenoten også slettes i samme operation.
- Firestore-felter og stier uden en relevant allow-regel er ikke tilgængelige for klienten.

## 6. Kendte begrænsninger

- Hvis et tag slettes globalt præcis samtidig med, at en anden klient tilknytter det til en note, kan et ID blive efterladt i tagIds. Brugerfladen viser kun kendte tagdokumenter. Security Rules validerer, at tagIds er en liste, men kontrollerer ikke alle elementers typer og referencer.
- Dublerede tag-navne kontrolleres i klienten. Helt samtidige oprettelser kan stadig føre til dubletter.
- Samtidige ændringer af samme felt løses efter seneste servergennemførte skrivning; der er ingen fuld konfliktfletning.
- Store lister og omfattende massesletninger er ikke belastningstestet. Firestore-operationer og Security Rules har grænser.
- Manuel sletning uden om appens servicefunktioner følger ikke nødvendigvis den tilsigtede oprydningslogik.
- Favoritter og billedvedhæftninger er endnu ikke implementeret. Firebase Storage anvendes ikke i eksamensversionen.

## 7. Fagligt fundament og kilder

Fra undervisningen:

- Firebase CRUD.pdf: Firestore CRUD og onSnapshot().
- 8 Login.pdf: Firebase Authentication.
- Mobiludvikling React Native efterår 2026.pdf: cloud-database, synkronisering og adgangsstyring.
- Jon_Eikholm_21_React_Native_kodeeksempler.pdf: state, komponenter, Firebase CRUD og login.

Fælles rum, medlemskontrol, tagrelationer, underliggende listeelementer og atomiske ændringer er projektspecifikke udvidelser af undervisningens principper.

Supplerende officiel dokumentation:

- [Firestore: tilføjelse og opdatering af data](https://firebase.google.com/docs/firestore/manage-data/add-data)
- [Firestore: transaktioner og batched writes](https://firebase.google.com/docs/firestore/manage-data/transactions)
- [Firestore: sletning af data](https://firebase.google.com/docs/firestore/manage-data/delete-data)
- [Firestore: validering af dokumentfelter](https://firebase.google.com/docs/firestore/security/rules-fields)
- [Firestore: adgangsregler](https://firebase.google.com/docs/firestore/security/rules-conditions)
