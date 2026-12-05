'use strict';
/* Translations. English is the base language; missing keys fall back to English. */

const LANGS = {
  en: { label: 'English', locale: 'en-GB' },
  nl: { label: 'Nederlands', locale: 'nl-NL' },
  de: { label: 'Deutsch', locale: 'de-DE' },
  es: { label: 'Español', locale: 'es-ES' },
};

const I18N = {
  en: {
    'ov.heading': 'All cards', 'ov.sort': 'Closest to bingo first',
    'ov.help': 'Live overview of every card for the winning pattern chosen above. Green = played, yellow border = still needed for the nearest bingo. Hover a square to see the song; click a card to check it.',
    'ov.bingo': 'BINGO', 'ov.toGo': '{n} to go', 'ov.summary': '{win} bingo · {one} need 1 more · {two} need 2 more',
    'nav.host': 'Play', 'nav.check': 'Check', 'nav.cards': 'Cards', 'nav.setup': 'Settings',
    'auth.connected': '● Connected to Spotify', 'auth.disconnected': '○ Not connected',

    'host.noPlaylist': 'No playlist loaded', 'host.nowPlaying': 'Now playing',
    'host.next': '▶ Next song', 'host.pause': '⏸ Pause', 'host.resume': '⏵ Resume', 'host.replay': '↺ Replay',
    'host.device': 'Device', 'host.chooseDevice': '— choose device —', 'host.refresh': '↻ Refresh',
    'host.hideTitle': 'Hide title (screen is shared)',
    'host.clip': 'Clip length (s, 0 = full song)', 'host.start': 'Start at (s)',
    'host.autoNext': 'Automatically play next after clip',
    'host.played': 'Played', 'host.newGame': 'New game', 'host.filter': 'Search played songs…',
    'host.remove': 'Remove from played list',

    'info.heading': 'Background on this song', 'info.show': 'Show',
    'info.empty': 'Start a song to see background information here.',
    'info.loading': 'Looking up background information…',
    'info.title': 'Title', 'info.artist': 'Artist', 'info.album': 'Album', 'info.year': 'Year',
    'info.duration': 'Duration', 'info.genres': 'Genres', 'info.single': '(single)', 'info.time': 'Time',
    'info.aboutSong': 'About the song', 'info.aboutArtist': 'About the artist',
    'info.noSong': 'No Wikipedia article found about this song.',
    'info.noArtist': 'No Wikipedia article found about the artist.',
    'info.readMore': 'Read more on Wikipedia',

    'check.heading': 'Check a card', 'check.cardNr': 'Card number', 'check.pattern': 'Winning pattern',
    'check.row': '1 horizontal row', 'check.line': '1 line (row, column or diagonal)',
    'check.tworows': '2 horizontal rows', 'check.full': 'Full card', 'check.btn': 'Check',
    'check.legend': 'Green = played. Click the squares the player crossed off: a red border means it was crossed off but has not been played (yet).',
    'check.lookupHeading': 'Look up a song',
    'check.lookupHelp': 'For cards not made in this app: search a title or artist to see if and when it was played.',
    'check.lookupPh': 'Title or artist…',
    'check.noCards': 'No cards created yet (see the Cards tab).',
    'check.noSuchCard': 'Card #{nr} does not exist (1–{max}).',
    'check.win': '✅ BINGO! Card #{nr} is valid.', 'check.nowin': '❌ Card #{nr}: no bingo yet.',
    'check.stats': ' ({hit} of {total} played{misses})', 'check.misses': ', {n} crossed off incorrectly',
    'check.playedAs': '✓ played as #{n}', 'check.notPlayed': 'not played',
    'check.nothing': 'Nothing found in the playlist.', 'free': 'FREE',

    'cards.heading': 'Create bingo cards',
    'cards.help': 'Every card gets a number. When someone calls "Bingo!", enter that number under Check. Cards are kept until you create new ones.',
    'cards.count': 'Number of cards', 'cards.size': 'Size', 'cards.free': 'Free square in the centre (5×5)',
    'cards.show': 'Show on card', 'cards.both': 'Title + artist', 'cards.title': 'Title only', 'cards.artist': 'Artist only',
    'cards.headingLabel': 'Title on card', 'cards.defaultHeading': 'Music Bingo',
    'cards.generate': 'Generate cards', 'cards.print': '🖨 Print / PDF',
    'cards.needPlaylist': 'Load a playlist first.',
    'cards.tooFew': 'Not enough songs: {needed} needed per card, the playlist has {have}.',
    'cards.replace': 'Existing cards will be replaced. Continue?',
    'cards.done': '{count} cards created ({size}×{size}).', 'cards.needCards': 'Create cards first.',

    'setup.connect': '1. Connect Spotify',
    'setup.step1': 'Go to <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> and create an app (tick <i>Web API</i>).',
    'setup.step2': 'Set the Redirect URI to exactly: <code id="redirectUri"></code>',
    'setup.step3': 'Under <b>User Management</b>, add the Spotify account you will host with.',
    'setup.step4': 'Paste the <b>Client ID</b> below and click Log in.',
    'setup.clientId': 'Client ID', 'setup.clientIdPh': 'e.g. 1a2b3c…',
    'setup.login': 'Log in with Spotify', 'setup.logout': 'Log out',
    'setup.premium': 'Controlling playback requires Spotify Premium. Open Spotify on the device the music should play from (laptop, phone, speaker).',
    'setup.playlist': '2. Load a playlist', 'setup.playlistLabel': 'Playlist link or ID',
    'setup.load': 'Load', 'setup.mine': 'My playlists', 'setup.language': 'Language',

    'msg.needClientId': 'Enter your Client ID first.', 'msg.loginDenied': 'Login denied: {e}',
    'msg.stateMismatch': 'Login failed (state mismatch). Please try again.', 'msg.loggedIn': 'Logged in to Spotify.',
    'msg.loginFailed': 'Login failed: {e}', 'msg.notLoggedIn': 'Not logged in — go to Settings.', 'msg.tokenError': 'Token error',

    'err.noDevice': 'No active device. Open Spotify on the playback device and select it above.',
    'err.premium': 'Controlling playback requires Spotify Premium.',
    'err.forbidden': 'No access (403): {m} — is your account listed under User Management of your Spotify app?',

    'pl.loading': 'Loading playlist…', 'pl.loadingN': 'Loading playlist… {n} songs',
    'pl.notOwner': '"{name}" belongs to {owner}, not to you. Spotify only lets apps in development mode read playlists you created or collaborate on. Fix: open the playlist in Spotify, select all songs (Cmd/Ctrl+A), right-click → Add to playlist → New playlist, and load that copy.',
    'pl.someoneElse': 'someone else',
    'pl.forbidden': 'Spotify refuses access to the songs in this playlist (403). Is your account listed under User Management of your Spotify app, and does it have Premium?',
    'pl.loaded': '"{name}" loaded: {n} songs.', 'pl.failed': 'Loading failed: {e}', 'pl.listLoading': 'Loading…',
    'pl.notLoadable': '· by {owner} – cannot be loaded', 'pl.other': 'another user', 'pl.none': 'No playlists found.',
    'pl.invalid': 'Not a valid playlist link or ID.',
    'pl.switch': 'A game with another playlist is in progress. Switch anyway? (the played list is kept)',

    'dev.none': 'No devices found. Open Spotify on your laptop/phone/speaker and click ↻.',
    'play.needPlaylist': 'Load a playlist first (Settings).', 'play.allPlayed': 'All songs have been played!',
    'played.removeConfirm': 'Remove "{name}" from the played list?',
    'game.newConfirm': 'Start a new game? The played list will be cleared (cards are kept).',
    'csv.filename': 'bingo-played',
  },

  nl: {
    'ov.heading': 'Alle kaarten', 'ov.sort': 'Dichtst bij bingo eerst',
    'ov.help': 'Live overzicht van alle kaarten voor het winpatroon hierboven. Groen = gespeeld, gele rand = nog nodig voor de dichtstbijzijnde bingo. Wijs een vakje aan voor het nummer; klik een kaart om hem te controleren.',
    'ov.bingo': 'BINGO', 'ov.toGo': 'nog {n}', 'ov.summary': '{win} bingo · {one} hebben er nog 1 nodig · {two} nog 2',
    'nav.host': 'Spelen', 'nav.check': 'Controleren', 'nav.cards': 'Kaarten', 'nav.setup': 'Instellingen',
    'auth.connected': '● Verbonden met Spotify', 'auth.disconnected': '○ Niet verbonden',

    'host.noPlaylist': 'Geen playlist geladen', 'host.nowPlaying': 'Nu aan het spelen',
    'host.next': '▶ Volgend nummer', 'host.pause': '⏸ Pauze', 'host.resume': '⏵ Hervat', 'host.replay': '↺ Opnieuw',
    'host.device': 'Apparaat', 'host.chooseDevice': '— kies apparaat —', 'host.refresh': '↻ Vernieuw',
    'host.hideTitle': 'Titel verbergen (scherm gedeeld)',
    'host.clip': 'Fragmentduur (s, 0 = heel nummer)', 'host.start': 'Start op (s)',
    'host.autoNext': 'Automatisch volgende na fragment',
    'host.played': 'Gespeeld', 'host.newGame': 'Nieuw spel', 'host.filter': 'Zoek in gespeelde nummers…',
    'host.remove': 'Verwijder uit gespeeld',

    'info.heading': 'Achtergrond bij dit nummer', 'info.show': 'Tonen',
    'info.empty': 'Start een nummer om hier achtergrondinformatie te zien.',
    'info.loading': 'Achtergrondinformatie opzoeken…',
    'info.title': 'Titel', 'info.artist': 'Artiest', 'info.album': 'Album', 'info.year': 'Jaar',
    'info.duration': 'Duur', 'info.genres': 'Genres', 'info.single': '(single)', 'info.time': 'Tijd',
    'info.aboutSong': 'Over het nummer', 'info.aboutArtist': 'Over de artiest',
    'info.noSong': 'Geen Wikipedia-artikel over dit nummer gevonden.',
    'info.noArtist': 'Geen Wikipedia-artikel over de artiest gevonden.',
    'info.readMore': 'Lees verder op Wikipedia',

    'check.heading': 'Kaart controleren', 'check.cardNr': 'Kaartnummer', 'check.pattern': 'Winpatroon',
    'check.row': '1 horizontale rij', 'check.line': '1 lijn (rij, kolom of diagonaal)',
    'check.tworows': '2 horizontale rijen', 'check.full': 'Volle kaart', 'check.btn': 'Controleer',
    'check.legend': 'Groen = gespeeld. Klik de vakjes aan die de speler heeft afgestreept: rood omrand = afgestreept maar (nog) niet gespeeld.',
    'check.lookupHeading': 'Los nummer opzoeken',
    'check.lookupHelp': 'Voor kaarten die niet uit deze app komen: zoek een titel of artiest en zie of en wanneer hij gespeeld is.',
    'check.lookupPh': 'Titel of artiest…',
    'check.noCards': 'Nog geen kaarten gemaakt (tab Kaarten).',
    'check.noSuchCard': 'Kaart #{nr} bestaat niet (1–{max}).',
    'check.win': '✅ BINGO! Kaart #{nr} is geldig.', 'check.nowin': '❌ Kaart #{nr}: nog geen bingo.',
    'check.stats': ' ({hit} van {total} gespeeld{misses})', 'check.misses': ', {n} onterecht afgestreept',
    'check.playedAs': '✓ gespeeld als #{n}', 'check.notPlayed': 'niet gespeeld',
    'check.nothing': 'Niets gevonden in de playlist.', 'free': 'VRIJ',

    'cards.heading': 'Bingokaarten maken',
    'cards.help': 'Elke kaart krijgt een nummer. Bij "Bingo!" vul je dat nummer in bij Controleren. Kaarten blijven bewaard tot je nieuwe maakt.',
    'cards.count': 'Aantal kaarten', 'cards.size': 'Formaat', 'cards.free': 'Vrij vak in het midden (5×5)',
    'cards.show': 'Toon op kaart', 'cards.both': 'Titel + artiest', 'cards.title': 'Alleen titel', 'cards.artist': 'Alleen artiest',
    'cards.headingLabel': 'Titel op kaart', 'cards.defaultHeading': 'Muziekbingo',
    'cards.generate': 'Genereer kaarten', 'cards.print': '🖨 Print / PDF',
    'cards.needPlaylist': 'Laad eerst een playlist.',
    'cards.tooFew': 'Te weinig nummers: {needed} nodig per kaart, playlist heeft er {have}.',
    'cards.replace': 'Bestaande kaarten worden vervangen. Doorgaan?',
    'cards.done': '{count} kaarten gemaakt ({size}×{size}).', 'cards.needCards': 'Maak eerst kaarten.',

    'setup.connect': '1. Spotify koppelen',
    'setup.step1': 'Ga naar <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> en maak een app (vink <i>Web API</i> aan).',
    'setup.step2': 'Zet als Redirect URI precies: <code id="redirectUri"></code>',
    'setup.step3': 'Voeg onder <b>User Management</b> het Spotify-account toe waarmee je host.',
    'setup.step4': 'Plak de <b>Client ID</b> hieronder en klik Inloggen.',
    'setup.clientId': 'Client ID', 'setup.clientIdPh': 'bijv. 1a2b3c…',
    'setup.login': 'Inloggen bij Spotify', 'setup.logout': 'Uitloggen',
    'setup.premium': 'Afspelen bedienen vereist Spotify Premium. Open Spotify op het apparaat waarop de muziek moet klinken (laptop, telefoon, speaker).',
    'setup.playlist': '2. Playlist laden', 'setup.playlistLabel': 'Playlist-link of ID',
    'setup.load': 'Laden', 'setup.mine': 'Mijn playlists', 'setup.language': 'Taal',

    'msg.needClientId': 'Vul eerst je Client ID in.', 'msg.loginDenied': 'Inloggen geweigerd: {e}',
    'msg.stateMismatch': 'Inloggen mislukt (state klopt niet). Probeer opnieuw.', 'msg.loggedIn': 'Ingelogd bij Spotify.',
    'msg.loginFailed': 'Inloggen mislukt: {e}', 'msg.notLoggedIn': 'Niet ingelogd — ga naar Instellingen.', 'msg.tokenError': 'Tokenfout',

    'err.noDevice': 'Geen actief apparaat. Open Spotify op het afspeelapparaat en kies het hierboven.',
    'err.premium': 'Afspelen bedienen vereist Spotify Premium.',
    'err.forbidden': 'Geen toegang (403): {m} — staat je account in de User Management van je Spotify-app?',

    'pl.loading': 'Playlist laden…', 'pl.loadingN': 'Playlist laden… {n} nummers',
    'pl.notOwner': '"{name}" is van {owner}, niet van jou. Spotify geeft apps in development mode alleen toegang tot playlists die je zelf hebt gemaakt of waaraan je meewerkt. Oplossing: open de playlist in Spotify, selecteer alle nummers (Cmd/Ctrl+A), rechtsklik → Toevoegen aan playlist → Nieuwe playlist, en laad die kopie.',
    'pl.someoneElse': 'iemand anders',
    'pl.forbidden': 'Spotify weigert toegang tot de nummers van deze playlist (403). Staat je account onder User Management van je Spotify-app, en heeft dat account Premium?',
    'pl.loaded': '"{name}" geladen: {n} nummers.', 'pl.failed': 'Laden mislukt: {e}', 'pl.listLoading': 'Laden…',
    'pl.notLoadable': '· van {owner} – niet laadbaar', 'pl.other': 'ander', 'pl.none': 'Geen playlists gevonden.',
    'pl.invalid': 'Geen geldige playlist-link of ID.',
    'pl.switch': 'Er is al een spel bezig met een andere playlist. Toch wisselen? (gespeelde lijst blijft staan)',

    'dev.none': 'Geen apparaten gevonden. Open Spotify op je laptop/telefoon/speaker en klik ↻.',
    'play.needPlaylist': 'Laad eerst een playlist (Instellingen).', 'play.allPlayed': 'Alle nummers zijn gespeeld!',
    'played.removeConfirm': '"{name}" uit de gespeelde lijst halen?',
    'game.newConfirm': 'Nieuw spel starten? De gespeelde lijst wordt leeggemaakt (kaarten blijven bewaard).',
    'csv.filename': 'bingo-gespeeld',
  },

  de: {
    'ov.heading': 'Alle Karten', 'ov.sort': 'Am nächsten an Bingo zuerst',
    'ov.help': 'Live-Übersicht aller Karten für das oben gewählte Gewinnmuster. Grün = gespielt, gelber Rand = fehlt noch zum nächsten Bingo. Zeige auf ein Feld für den Song; klicke eine Karte an, um sie zu prüfen.',
    'ov.bingo': 'BINGO', 'ov.toGo': 'noch {n}', 'ov.summary': '{win} Bingo · {one} fehlt noch 1 · {two} fehlen noch 2',
    'nav.host': 'Spielen', 'nav.check': 'Prüfen', 'nav.cards': 'Karten', 'nav.setup': 'Einstellungen',
    'auth.connected': '● Mit Spotify verbunden', 'auth.disconnected': '○ Nicht verbunden',

    'host.noPlaylist': 'Keine Playlist geladen', 'host.nowPlaying': 'Läuft gerade',
    'host.next': '▶ Nächster Song', 'host.pause': '⏸ Pause', 'host.resume': '⏵ Weiter', 'host.replay': '↺ Nochmal',
    'host.device': 'Gerät', 'host.chooseDevice': '— Gerät wählen —', 'host.refresh': '↻ Aktualisieren',
    'host.hideTitle': 'Titel ausblenden (Bildschirm geteilt)',
    'host.clip': 'Ausschnittlänge (s, 0 = ganzer Song)', 'host.start': 'Start bei (s)',
    'host.autoNext': 'Nach dem Ausschnitt automatisch weiter',
    'host.played': 'Gespielt', 'host.newGame': 'Neues Spiel', 'host.filter': 'Gespielte Songs durchsuchen…',
    'host.remove': 'Aus der Liste entfernen',

    'info.heading': 'Hintergrund zu diesem Song', 'info.show': 'Anzeigen',
    'info.empty': 'Starte einen Song, um hier Hintergrundinformationen zu sehen.',
    'info.loading': 'Hintergrundinformationen werden gesucht…',
    'info.title': 'Titel', 'info.artist': 'Künstler', 'info.album': 'Album', 'info.year': 'Jahr',
    'info.duration': 'Dauer', 'info.genres': 'Genres', 'info.single': '(Single)', 'info.time': 'Zeit',
    'info.aboutSong': 'Über den Song', 'info.aboutArtist': 'Über den Künstler',
    'info.noSong': 'Kein Wikipedia-Artikel zu diesem Song gefunden.',
    'info.noArtist': 'Kein Wikipedia-Artikel zum Künstler gefunden.',
    'info.readMore': 'Weiterlesen auf Wikipedia',

    'check.heading': 'Karte prüfen', 'check.cardNr': 'Kartennummer', 'check.pattern': 'Gewinnmuster',
    'check.row': '1 waagerechte Reihe', 'check.line': '1 Linie (Reihe, Spalte oder Diagonale)',
    'check.tworows': '2 waagerechte Reihen', 'check.full': 'Volle Karte', 'check.btn': 'Prüfen',
    'check.legend': 'Grün = gespielt. Klicke die Felder an, die der Spieler abgehakt hat: roter Rand = abgehakt, aber (noch) nicht gespielt.',
    'check.lookupHeading': 'Song nachschlagen',
    'check.lookupHelp': 'Für Karten, die nicht aus dieser App stammen: Suche nach Titel oder Künstler und sieh, ob und wann er gespielt wurde.',
    'check.lookupPh': 'Titel oder Künstler…',
    'check.noCards': 'Noch keine Karten erstellt (Reiter Karten).',
    'check.noSuchCard': 'Karte #{nr} existiert nicht (1–{max}).',
    'check.win': '✅ BINGO! Karte #{nr} ist gültig.', 'check.nowin': '❌ Karte #{nr}: noch kein Bingo.',
    'check.stats': ' ({hit} von {total} gespielt{misses})', 'check.misses': ', {n} zu Unrecht abgehakt',
    'check.playedAs': '✓ gespielt als #{n}', 'check.notPlayed': 'nicht gespielt',
    'check.nothing': 'Nichts in der Playlist gefunden.', 'free': 'FREI',

    'cards.heading': 'Bingokarten erstellen',
    'cards.help': 'Jede Karte bekommt eine Nummer. Ruft jemand „Bingo!“, gib diese Nummer unter Prüfen ein. Karten bleiben gespeichert, bis du neue erstellst.',
    'cards.count': 'Anzahl Karten', 'cards.size': 'Größe', 'cards.free': 'Freies Feld in der Mitte (5×5)',
    'cards.show': 'Auf der Karte zeigen', 'cards.both': 'Titel + Künstler', 'cards.title': 'Nur Titel', 'cards.artist': 'Nur Künstler',
    'cards.headingLabel': 'Überschrift auf der Karte', 'cards.defaultHeading': 'Musikbingo',
    'cards.generate': 'Karten erstellen', 'cards.print': '🖨 Drucken / PDF',
    'cards.needPlaylist': 'Lade zuerst eine Playlist.',
    'cards.tooFew': 'Zu wenige Songs: {needed} pro Karte nötig, die Playlist hat {have}.',
    'cards.replace': 'Vorhandene Karten werden ersetzt. Fortfahren?',
    'cards.done': '{count} Karten erstellt ({size}×{size}).', 'cards.needCards': 'Erstelle zuerst Karten.',

    'setup.connect': '1. Spotify verbinden',
    'setup.step1': 'Gehe zu <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> und erstelle eine App (<i>Web API</i> ankreuzen).',
    'setup.step2': 'Trage als Redirect URI genau ein: <code id="redirectUri"></code>',
    'setup.step3': 'Füge unter <b>User Management</b> das Spotify-Konto hinzu, mit dem du spielst.',
    'setup.step4': 'Füge die <b>Client ID</b> unten ein und klicke auf Anmelden.',
    'setup.clientId': 'Client ID', 'setup.clientIdPh': 'z. B. 1a2b3c…',
    'setup.login': 'Bei Spotify anmelden', 'setup.logout': 'Abmelden',
    'setup.premium': 'Die Wiedergabesteuerung erfordert Spotify Premium. Öffne Spotify auf dem Gerät, auf dem die Musik laufen soll (Laptop, Handy, Lautsprecher).',
    'setup.playlist': '2. Playlist laden', 'setup.playlistLabel': 'Playlist-Link oder ID',
    'setup.load': 'Laden', 'setup.mine': 'Meine Playlists', 'setup.language': 'Sprache',

    'msg.needClientId': 'Gib zuerst deine Client ID ein.', 'msg.loginDenied': 'Anmeldung abgelehnt: {e}',
    'msg.stateMismatch': 'Anmeldung fehlgeschlagen (State stimmt nicht). Bitte erneut versuchen.', 'msg.loggedIn': 'Bei Spotify angemeldet.',
    'msg.loginFailed': 'Anmeldung fehlgeschlagen: {e}', 'msg.notLoggedIn': 'Nicht angemeldet — gehe zu Einstellungen.', 'msg.tokenError': 'Token-Fehler',

    'err.noDevice': 'Kein aktives Gerät. Öffne Spotify auf dem Wiedergabegerät und wähle es oben aus.',
    'err.premium': 'Die Wiedergabesteuerung erfordert Spotify Premium.',
    'err.forbidden': 'Kein Zugriff (403): {m} — ist dein Konto im User Management deiner Spotify-App eingetragen?',

    'pl.loading': 'Playlist wird geladen…', 'pl.loadingN': 'Playlist wird geladen… {n} Songs',
    'pl.notOwner': '„{name}“ gehört {owner}, nicht dir. Spotify erlaubt Apps im Development Mode nur den Zugriff auf Playlists, die du selbst erstellt hast oder an denen du mitarbeitest. Lösung: Öffne die Playlist in Spotify, markiere alle Songs (Cmd/Strg+A), Rechtsklick → Zur Playlist hinzufügen → Neue Playlist, und lade diese Kopie.',
    'pl.someoneElse': 'jemand anderem',
    'pl.forbidden': 'Spotify verweigert den Zugriff auf die Songs dieser Playlist (403). Ist dein Konto im User Management deiner Spotify-App eingetragen, und hat es Premium?',
    'pl.loaded': '„{name}“ geladen: {n} Songs.', 'pl.failed': 'Laden fehlgeschlagen: {e}', 'pl.listLoading': 'Lädt…',
    'pl.notLoadable': '· von {owner} – nicht ladbar', 'pl.other': 'anderem Nutzer', 'pl.none': 'Keine Playlists gefunden.',
    'pl.invalid': 'Kein gültiger Playlist-Link und keine gültige ID.',
    'pl.switch': 'Es läuft bereits ein Spiel mit einer anderen Playlist. Trotzdem wechseln? (die Liste der gespielten Songs bleibt erhalten)',

    'dev.none': 'Keine Geräte gefunden. Öffne Spotify auf Laptop/Handy/Lautsprecher und klicke auf ↻.',
    'play.needPlaylist': 'Lade zuerst eine Playlist (Einstellungen).', 'play.allPlayed': 'Alle Songs wurden gespielt!',
    'played.removeConfirm': '„{name}“ aus der Liste der gespielten Songs entfernen?',
    'game.newConfirm': 'Neues Spiel starten? Die Liste der gespielten Songs wird geleert (Karten bleiben erhalten).',
    'csv.filename': 'bingo-gespielt',
  },

  es: {
    'ov.heading': 'Todos los cartones', 'ov.sort': 'Más cerca del bingo primero',
    'ov.help': 'Vista en directo de todos los cartones para el patrón ganador elegido arriba. Verde = ha sonado, borde amarillo = falta para el bingo más cercano. Pasa el ratón por una casilla para ver la canción; haz clic en un cartón para comprobarlo.',
    'ov.bingo': '¡BINGO!', 'ov.toGo': 'faltan {n}', 'ov.summary': '{win} bingo · {one} a falta de 1 · {two} a falta de 2',
    'nav.host': 'Jugar', 'nav.check': 'Comprobar', 'nav.cards': 'Cartones', 'nav.setup': 'Ajustes',
    'auth.connected': '● Conectado a Spotify', 'auth.disconnected': '○ No conectado',

    'host.noPlaylist': 'Ninguna playlist cargada', 'host.nowPlaying': 'Sonando ahora',
    'host.next': '▶ Siguiente canción', 'host.pause': '⏸ Pausa', 'host.resume': '⏵ Reanudar', 'host.replay': '↺ Repetir',
    'host.device': 'Dispositivo', 'host.chooseDevice': '— elige dispositivo —', 'host.refresh': '↻ Actualizar',
    'host.hideTitle': 'Ocultar título (pantalla compartida)',
    'host.clip': 'Duración del fragmento (s, 0 = canción entera)', 'host.start': 'Empezar en (s)',
    'host.autoNext': 'Pasar a la siguiente automáticamente',
    'host.played': 'Sonadas', 'host.newGame': 'Nueva partida', 'host.filter': 'Buscar en canciones sonadas…',
    'host.remove': 'Quitar de la lista',

    'info.heading': 'Contexto de esta canción', 'info.show': 'Mostrar',
    'info.empty': 'Pon una canción para ver aquí información de contexto.',
    'info.loading': 'Buscando información…',
    'info.title': 'Título', 'info.artist': 'Artista', 'info.album': 'Álbum', 'info.year': 'Año',
    'info.duration': 'Duración', 'info.genres': 'Géneros', 'info.single': '(sencillo)', 'info.time': 'Hora',
    'info.aboutSong': 'Sobre la canción', 'info.aboutArtist': 'Sobre el artista',
    'info.noSong': 'No se encontró ningún artículo de Wikipedia sobre esta canción.',
    'info.noArtist': 'No se encontró ningún artículo de Wikipedia sobre el artista.',
    'info.readMore': 'Seguir leyendo en Wikipedia',

    'check.heading': 'Comprobar un cartón', 'check.cardNr': 'Número de cartón', 'check.pattern': 'Patrón ganador',
    'check.row': '1 fila horizontal', 'check.line': '1 línea (fila, columna o diagonal)',
    'check.tworows': '2 filas horizontales', 'check.full': 'Cartón lleno', 'check.btn': 'Comprobar',
    'check.legend': 'Verde = sonada. Haz clic en las casillas que el jugador ha tachado: borde rojo = tachada pero (todavía) no ha sonado.',
    'check.lookupHeading': 'Buscar una canción',
    'check.lookupHelp': 'Para cartones que no se hicieron con esta app: busca un título o artista y comprueba si ha sonado y cuándo.',
    'check.lookupPh': 'Título o artista…',
    'check.noCards': 'Todavía no hay cartones (pestaña Cartones).',
    'check.noSuchCard': 'El cartón #{nr} no existe (1–{max}).',
    'check.win': '✅ ¡BINGO! El cartón #{nr} es válido.', 'check.nowin': '❌ Cartón #{nr}: todavía no hay bingo.',
    'check.stats': ' ({hit} de {total} sonadas{misses})', 'check.misses': ', {n} tachadas por error',
    'check.playedAs': '✓ sonó como #{n}', 'check.notPlayed': 'no ha sonado',
    'check.nothing': 'No se encontró nada en la playlist.', 'free': 'LIBRE',

    'cards.heading': 'Crear cartones de bingo',
    'cards.help': 'Cada cartón tiene un número. Cuando alguien cante «¡Bingo!», introduce ese número en Comprobar. Los cartones se guardan hasta que crees otros nuevos.',
    'cards.count': 'Número de cartones', 'cards.size': 'Tamaño', 'cards.free': 'Casilla libre en el centro (5×5)',
    'cards.show': 'Mostrar en el cartón', 'cards.both': 'Título + artista', 'cards.title': 'Solo título', 'cards.artist': 'Solo artista',
    'cards.headingLabel': 'Título del cartón', 'cards.defaultHeading': 'Bingo musical',
    'cards.generate': 'Generar cartones', 'cards.print': '🖨 Imprimir / PDF',
    'cards.needPlaylist': 'Primero carga una playlist.',
    'cards.tooFew': 'No hay suficientes canciones: se necesitan {needed} por cartón y la playlist tiene {have}.',
    'cards.replace': 'Los cartones existentes se reemplazarán. ¿Continuar?',
    'cards.done': '{count} cartones creados ({size}×{size}).', 'cards.needCards': 'Primero crea cartones.',

    'setup.connect': '1. Conectar Spotify',
    'setup.step1': 'Ve a <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> y crea una app (marca <i>Web API</i>).',
    'setup.step2': 'Pon como Redirect URI exactamente: <code id="redirectUri"></code>',
    'setup.step3': 'En <b>User Management</b>, añade la cuenta de Spotify con la que vas a jugar.',
    'setup.step4': 'Pega el <b>Client ID</b> abajo y haz clic en Iniciar sesión.',
    'setup.clientId': 'Client ID', 'setup.clientIdPh': 'p. ej. 1a2b3c…',
    'setup.login': 'Iniciar sesión con Spotify', 'setup.logout': 'Cerrar sesión',
    'setup.premium': 'Controlar la reproducción requiere Spotify Premium. Abre Spotify en el dispositivo donde debe sonar la música (portátil, móvil, altavoz).',
    'setup.playlist': '2. Cargar una playlist', 'setup.playlistLabel': 'Enlace o ID de la playlist',
    'setup.load': 'Cargar', 'setup.mine': 'Mis playlists', 'setup.language': 'Idioma',

    'msg.needClientId': 'Primero introduce tu Client ID.', 'msg.loginDenied': 'Inicio de sesión rechazado: {e}',
    'msg.stateMismatch': 'Error al iniciar sesión (state no coincide). Inténtalo de nuevo.', 'msg.loggedIn': 'Sesión iniciada en Spotify.',
    'msg.loginFailed': 'Error al iniciar sesión: {e}', 'msg.notLoggedIn': 'No has iniciado sesión — ve a Ajustes.', 'msg.tokenError': 'Error de token',

    'err.noDevice': 'No hay ningún dispositivo activo. Abre Spotify en el dispositivo de reproducción y selecciónalo arriba.',
    'err.premium': 'Controlar la reproducción requiere Spotify Premium.',
    'err.forbidden': 'Sin acceso (403): {m} — ¿está tu cuenta en User Management de tu app de Spotify?',

    'pl.loading': 'Cargando playlist…', 'pl.loadingN': 'Cargando playlist… {n} canciones',
    'pl.notOwner': '«{name}» pertenece a {owner}, no a ti. Spotify solo permite a las apps en modo desarrollo leer playlists que hayas creado o en las que colabores. Solución: abre la playlist en Spotify, selecciona todas las canciones (Cmd/Ctrl+A), clic derecho → Añadir a playlist → Nueva playlist, y carga esa copia.',
    'pl.someoneElse': 'otra persona',
    'pl.forbidden': 'Spotify deniega el acceso a las canciones de esta playlist (403). ¿Está tu cuenta en User Management de tu app de Spotify y tiene Premium?',
    'pl.loaded': '«{name}» cargada: {n} canciones.', 'pl.failed': 'Error al cargar: {e}', 'pl.listLoading': 'Cargando…',
    'pl.notLoadable': '· de {owner} – no se puede cargar', 'pl.other': 'otro usuario', 'pl.none': 'No se encontraron playlists.',
    'pl.invalid': 'No es un enlace o ID de playlist válido.',
    'pl.switch': 'Hay una partida en curso con otra playlist. ¿Cambiar de todos modos? (la lista de canciones sonadas se conserva)',

    'dev.none': 'No se encontraron dispositivos. Abre Spotify en tu portátil/móvil/altavoz y haz clic en ↻.',
    'play.needPlaylist': 'Primero carga una playlist (Ajustes).', 'play.allPlayed': '¡Han sonado todas las canciones!',
    'played.removeConfirm': '¿Quitar «{name}» de la lista de canciones sonadas?',
    'game.newConfirm': '¿Empezar una nueva partida? La lista de canciones sonadas se vaciará (los cartones se conservan).',
    'csv.filename': 'bingo-sonadas',
  },
};

let LANG = 'en';
function detectLang() {
  try {
    const saved = JSON.parse(localStorage.getItem('spotifyBingo.lang') || 'null');
    if (saved && I18N[saved]) return saved;
  } catch {}
  return 'en'; // English by default; the user picks another language in the top bar.
}
function t(key, vars) {
  let s = I18N[LANG]?.[key] ?? I18N.en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}
function locale() { return LANGS[LANG].locale; }
function applyI18n(root = document) {
  document.documentElement.lang = LANG;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
}
function setLang(l) {
  LANG = I18N[l] ? l : 'en';
  localStorage.setItem('spotifyBingo.lang', JSON.stringify(LANG));
}
LANG = detectLang();
