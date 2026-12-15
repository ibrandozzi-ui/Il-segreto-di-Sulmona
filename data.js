// Contenuti dell'avventura "Il segreto di Sulmona"
// Ogni tappa: dati del luogo, checkpoint, piano B, scena, gioco, uscita.

const VOCI = {
  sulmino:     { nome: "Sulmino",              pitch: 1.5, rate: 1.05 },
  ovidio:      { nome: "Ovidio",               pitch: 0.8, rate: 0.9 },
  panfilo:     { nome: "San Panfilo",          pitch: 0.7, rate: 0.88 },
  vecchio:     { nome: "Organo Vecchio",       pitch: 0.6, rate: 0.85 },
  giovane:     { nome: "Organo Giovane",       pitch: 1.3, rate: 1.1 },
  cavaliere:   { nome: "Il cavaliere",         pitch: 1.0, rate: 1.1 },
  floresella:  { nome: "Floresella",           pitch: 1.35, rate: 0.95 },
  confettiere: { nome: "Il maestro confettiere", pitch: 0.85, rate: 1.0 }
};

const PARTENZA = "Villa Comunale, Viale Roosevelt 17";

const TAPPE = [
  {
    id: "01_ovidio", arrivo: {"tempo": "9 min", "dist": "550 m", "mezzo": "a piedi"}, maps: "https://www.google.com/maps/search/?api=1&query=Statua+di+Ovidio,+Piazza+XX+Settembre,+Sulmona", num: "I", latino: "Metamorphoses", ita: "Le trasformazioni",
    luogo: "Statua di Publio Ovidio Nasone", img: "img/ovidio.jpg",
    confetto: { nome: "dorato", colore: "#E2B33C" },
    intro: "Ciao, Esploratore del Tempo! Sono Sulmino e abito qui, a Sulmona. Ho combinato un guaio: ho perso i sette confetti magici del Sacchetto dei Tempi! Senza di loro la luna si spegne. Il primo è rotolato vicino al mio amico più famoso: l'uomo di bronzo con il mantello. Inquadralo con il telefono!",
    pianoB: { domanda: "Guarda bene la statua: Ovidio sta pensando. Dove tiene la mano?", opzioni: ["Sul mento", "Sulla testa", "In tasca"], giusta: 0,
              bravo: "Esatto! E guarda il suo nome sotto i piedi: OVIDIVS, con la V al posto della U, come scrivevano i Romani!" },
    scena: [
      ["sulmino", "Ciao! Lei chi è?"],
      ["ovidio", "Salve, piccolo viaggiatore! Sono Ovidio, il poeta. Sono nato proprio qui, a Sulmona, più di duemila anni fa."],
      ["sulmino", "Davvero? E poi dove è andato?"],
      ["ovidio", "A Roma, a studiare e a scrivere poesie. Ma non ho mai dimenticato la mia città. Ho scritto: Sulmo mihi patria est. Vuol dire: Sulmona è la mia patria."],
      ["sulmino", "Che cosa vuol dire Metamorfosi?"],
      ["ovidio", "Vuol dire trasformazione. Nel mio libro più famoso ci sono più di duecento storie: si comincia dal Caos, e poi ninfe e ragazze diventano alberi, ragni, stelle."],
      ["sulmino", "E anche io mi trasformo?"],
      ["ovidio", "Certo! Cresci, impari, cambi ogni giorno: è la magia della vita. Ma prima, una prova!"]
    ],
    gioco: { tipo: "quiz", titolo: "Indovina la metamorfosi", domande: [
      { d: "Nelle Metamorfosi la ninfa Dafne si trasforma in un albero. Quale?", o: ["Alloro", "Quercia", "Pino"], g: 0, nota: "Ancora oggi, a chi si laurea si regala una corona di alloro!" },
      { d: "Aracne era bravissima a tessere. In che animale si trasforma?", o: ["Ragno", "Farfalla", "Gatto"], g: 0, nota: "Per questo il ragno tesse ancora la sua tela!" },
      { d: "Quante storie di trasformazioni ci sono nelle Metamorfosi?", o: ["Più di 200", "7", "50"], g: 0, nota: "Un libro gigantesco, diviso in quindici parti!" }
    ]},
    uscita: "Il confetto d'oro è tuo! È il confetto delle trasformazioni. Ora andiamo dove comincia ogni vita: la cattedrale di San Panfilo!"
  },
  {
    id: "02_san_panfilo", arrivo: {"tempo": "12 min", "dist": "700 m", "mezzo": "a piedi"}, maps: "https://www.google.com/maps/search/?api=1&query=Cattedrale+di+San+Panfilo,+Sulmona", num: "II", latino: "Ortus", ita: "La nascita",
    luogo: "Cattedrale di San Panfilo", img: "img/panfilo.jpg",
    confetto: { nome: "rosa o azzurro", colore: "#F4A6B8", colore2: "#8EC5EA" },
    intro: "Ortus in latino vuol dire nascita, come il sole che sorge. Questa è la chiesa più antica di Sulmona! Mettiti davanti al grande portale e inquadralo.",
    pianoB: { domanda: "Guarda il grande portale: quali animali di pietra fanno la guardia ai lati della porta?", opzioni: ["Due leoni", "Due cavalli", "Due aquile"], giusta: 0,
              bravo: "Esatto! Fanno la guardia da più di seicento anni!" },
    scena: [
      ["sulmino", "Che chiesa enorme! Quanti anni ha?"],
      ["panfilo", "Più di mille! Sono Panfilo, il santo protettore di Sulmona. Pensa: tantissimo tempo fa, qui sotto c'era un tempio dedicato agli dei Apollo e Vesta."],
      ["sulmino", "E come mai fuori è antica e dentro sembra nuova?"],
      ["panfilo", "I terremoti l'hanno ferita tante volte, ma i sulmonesi l'hanno sempre ricostruita. Fuori è rimasto il portale del 1391, con i due leoni di guardia."],
      ["sulmino", "Cosa c'è di speciale dentro?"],
      ["panfilo", "Il fonte battesimale, una grande vasca di marmo. Per secoli quasi tutti i bambini della zona sono stati battezzati qui. Nascere vuol dire entrare in una comunità che ti accoglie, e anche in altre religioni la nascita si festeggia dando al bambino il suo nome."],
      ["sulmino", "E là sotto, nella cripta?"],
      ["panfilo", "C'è un'antica Madonna di pietra seduta su un trono speciale: come pomelli ha due pesi romani! Ora aguzza la vista."]
    ],
    gioco: { tipo: "dettaglio", titolo: "Caccia al dettaglio", foto: "img/portale.jpg", obiettivi: [
      { d: "Tocca l'arco a punta sopra la porta", zone: [{ x: .49, y: .1, r: .12 }] },
      { d: "Tocca la scena dipinta sopra la porta", zone: [{ x: .47, y: .24, r: .11 }] },
      { d: "Tocca uno dei due leoni di pietra", zone: [{ x: .19, y: .78, r: .11 }, { x: .79, y: .75, r: .11 }] }
    ]},
    uscita: "Scegli il tuo confetto della nascita: rosa o azzurro? Bravo! Ora corriamo dove si festeggia l'amore: l'Annunziata!"
  },
  {
    id: "03_annunziata", arrivo: {"tempo": "10 min", "dist": "550 m", "mezzo": "a piedi"}, maps: "https://www.google.com/maps/search/?api=1&query=Complesso+della+SS.+Annunziata,+Sulmona", num: "III", latino: "Nuptiae", ita: "Le nozze",
    luogo: "Complesso della SS. Annunziata", img: "img/organi.jpg",
    confetto: { nome: "bianco", colore: "#F7F4EE" },
    intro: "Nuptiae vuol dire nozze. Guarda che palazzo meraviglioso: è il monumento più famoso di Sulmona! Inquadra la facciata della chiesa.",
    pianoB: { domanda: "Guarda la facciata della chiesa: quanti piani di colonne ci sono, uno sopra l'altro?", opzioni: ["2", "1", "4"], giusta: 0,
              bravo: "Giusto! Due piani di colonne, come una torta nuziale!" },
    scena: [
      ["sulmino", "Guarda quanto è alto quel campanile!"],
      ["giovane", "Sessantacinque metri e mezzo! E hai visto la cupola? Sta all'aperto, senza un tetto che la copre: è l'unica così a Sulmona."],
      ["vecchio", "Ehm ehm! Piacere, io sono l'Organo Vecchio, del 1749. Settecento anni fa qui c'era anche un grande ospedale per aiutare i malati."],
      ["sulmino", "Perché voi due state uno di fronte all'altro?"],
      ["vecchio", "Così ci guardiamo e suoniamo insieme da quasi trecento anni! Siamo tra gli organi che si guardano più antichi d'Italia."],
      ["sulmino", "E per chi suonate?"],
      ["giovane", "Per gli sposi! Tanti sulmonesi si sposano qui. Una volta il matrimonio era un accordo tra famiglie, oggi ci si sposa per amore. E all'uscita, pioggia di confetti!"],
      ["vecchio", "Su, suoniamo un duetto insieme!"]
    ],
    gioco: { tipo: "duetto", titolo: "Il duetto", livelli: [3, 4, 5] },
    uscita: "Il confetto bianco è il confetto delle nozze! Ora andiamo nella piazza dove tutti si incontrano: piazza Garibaldi!"
  },
  {
    id: "04_piazza_garibaldi", arrivo: {"tempo": "7 min", "dist": "350 m", "mezzo": "a piedi"}, maps: "https://www.google.com/maps/search/?api=1&query=Piazza+Garibaldi,+Sulmona", num: "IV", latino: "Humanitas", ita: "Stare insieme",
    luogo: "Piazza Garibaldi e l'acquedotto", img: "img/cavaliere.jpg",
    confetto: { nome: "verde", colore: "#6DBE6B" },
    intro: "Humanitas vuol dire essere umani, stare insieme. Questa è una delle piazze più grandi d'Italia! Inquadra i grandi archi di pietra dell'acquedotto.",
    pianoB: { domanda: "Vai alla fontana attaccata all'ultimo arco: che faccia c'è al centro?", opzioni: ["Un vecchio con la barba", "Un leone", "Un pesce"], giusta: 0,
              bravo: "Esatto! È la Fontana del Vecchio, costruita nel 1474!" },
    scena: [
      ["sulmino", "Quanti archi! Chi li ha costruiti?"],
      ["cavaliere", "Al galoppo! Sono un cavaliere della Giostra. Questi archi sono l'acquedotto di Manfredi di Svevia, del 1256: portava in città l'acqua del fiume Gizio."],
      ["sulmino", "E adesso porta ancora l'acqua?"],
      ["cavaliere", "No, oggi riposa e guarda la piazza. Ma è lungo più di cento metri! Contali: sono ventuno archi."],
      ["sulmino", "Cosa succede in questa piazza?"],
      ["cavaliere", "Di tutto! Il mercato, due volte a settimana. E a Pasqua la Madonna che scappa: corre verso il figlio, il mantello nero cade e sotto c'è un vestito verde, il colore della speranza. E volano dodici colombe bianche!"],
      ["sulmino", "E tu quando arrivi?"],
      ["cavaliere", "A fine luglio, per la Giostra Cavalleresca: quattro sestieri e tre borghi corrono a cavallo facendo un grande otto, e con la lancia bisogna infilare gli anelli. A giugno c'è anche la Giostra dei più giovani. Provaci anche tu!"]
    ],
    gioco: { tipo: "anello", titolo: "Infila l'anello", colpi: 3 },
    uscita: "Il confetto verde è il confetto della speranza e dello stare insieme! Ora andiamo nell'angolo della piazza, sulla scalinata di Santa Chiara."
  },
  {
    id: "05_santa_chiara", arrivo: {"tempo": "2 min", "dist": "160 m", "mezzo": "a piedi"}, maps: "https://www.google.com/maps/search/?api=1&query=Chiesa+di+Santa+Chiara,+Sulmona", num: "V", latino: "Memoria", ita: "Il ricordo",
    luogo: "Monastero e chiesa di Santa Chiara", img: "img/floresella.jpg",
    confetto: { nome: "argento", colore: "#C9CED6" },
    intro: "Memoria vuol dire ricordo. Sali la scalinata: la chiesa si nasconde e si fa scoprire piano piano, come una sorpresa! Inquadra la facciata.",
    pianoB: { domanda: "Guarda la parte più alta della facciata: come finisce?", opzioni: ["Con una curva", "Con una punta", "È piatta"], giusta: 0,
              bravo: "Bravissimo! E sopra la porta c'è anche una finestra rotonda!" },
    scena: [
      ["sulmino", "Che bella scalinata! Chi abitava qui?"],
      ["floresella", "Le suore Clarisse! Io sono Floresella, e ho fondato questo monastero più di settecento anni fa."],
      ["sulmino", "Cosa facevano le suore tutto il giorno?"],
      ["floresella", "Pregavano, coltivavano l'orto e lavoravano con le mani. Dentro la chiesa ci sono piccoli balconi dorati con le grate: da lì guardavamo la messa senza farci vedere."],
      ["sulmino", "È vero che avete inventato qualcosa di dolce?"],
      ["floresella", "Sì! I primi fiori di confetti, legati con fili di seta, da regalare alle spose. E ricorda: i confetti si regalano sempre in numero dispari."],
      ["sulmino", "Perché dispari?"],
      ["floresella", "Tre per la famiglia, cinque per la felicità e la salute, sette per la vita piena. Ricordare è importante: quello che impariamo da chi viene prima, lo insegniamo a chi viene dopo. Vediamo la tua memoria!"]
    ],
    gioco: { tipo: "memory", titolo: "Memory dei ricordi",
      carte: [["📜", "Ovidio"], ["🌿", "Alloro"], ["💧", "Fonte"], ["🎵", "Organo"], ["🏛️", "Acquedotto"], ["🐴", "Giostra"]] },
    uscita: "Il confetto d'argento è il confetto della memoria! Ora andiamo a vedere come si fanno davvero i confetti: alla Confetteria del Corso, qui vicino!"
  },
  {
    id: "06_confetteria", arrivo: {"tempo": "3 min", "dist": "170 m", "mezzo": "a piedi"}, maps: "https://www.google.com/maps/search/?api=1&query=Confetti+Di+Carlo,+Corso+Ovidio+185,+Sulmona", num: "VI", latino: "Ars", ita: "L'arte",
    luogo: "Confetteria del Corso", img: "img/confettiere.jpg",
    confetto: { nome: "rosso", colore: "#D9443F" },
    intro: "Ars vuol dire arte: l'arte delle mani che creano cose bellissime. Sulmona è famosa in tutto il mondo come la città dei confetti! Inquadra l'insegna della confetteria.",
    pianoB: { domanda: "Guarda la vetrina: in che forma sono sistemati i confetti?", opzioni: ["A forma di fiori", "A forma di stelle", "A forma di animali"], giusta: 0,
              bravo: "Esatto! Fiori di confetti, proprio come quelli delle Clarisse!" },
    scena: [
      ["sulmino", "Mmm, che profumo! Com'è fatto un confetto dentro?"],
      ["confettiere", "Ciao! Sono il maestro confettiere. Dentro c'è una mandorla pelata e croccante, fuori un guscio di zucchero, senza farina: è il segreto del confetto di Sulmona!"],
      ["sulmino", "È sempre stato così?"],
      ["confettiere", "No! Nel Medioevo lo zucchero quasi non c'era: la mandorla si copriva di miele. Lo zucchero è arrivato circa cinquecento anni fa. E poi abbiamo inventato anche la ciocomandorla, con il cioccolato!"],
      ["sulmino", "E quei fiori in vetrina?"],
      ["confettiere", "Le signore di Sulmona legano i confetti con fili di seta e cotone e creano fiori, spighe e grappoli. Già nel 1846 qui c'erano dodici fabbriche di confetti!"],
      ["sulmino", "Allora anche la mandorla si trasforma!"],
      ["confettiere", "Proprio come diceva Ovidio! Ma ogni festa ha il suo colore. Sai abbinarli?"]
    ],
    gioco: { tipo: "colori", titolo: "Il colore della festa", coppie: [
      ["Rosa o azzurro", "#F4A6B8", "La nascita"],
      ["Bianco", "#F7F4EE", "Il matrimonio"],
      ["Verde", "#6DBE6B", "I 18 anni"],
      ["Rosso", "#D9443F", "La laurea"],
      ["Argento", "#C9CED6", "25 anni di nozze"],
      ["Oro", "#E2B33C", "50 anni di nozze"]
    ], curiosita: "Nei sacchetti i confetti sono sempre in numero dispari. Sette vogliono dire la vita piena, proprio come i sette confetti del Sacchetto dei Tempi!" },
    uscita: "Il confetto rosso è tuo! Ne manca solo uno. Ora una piccola pausa, poi saliamo sul pullman o in macchina: l'ultimo confetto ci aspetta fuori città, in un luogo silenzioso dove Sulmona custodisce i suoi ricordi."
  },
  {
    id: "07_cimitero", arrivo: {"tempo": "15–20 min", "dist": "2,5 km", "mezzo": "in pullman o in auto"}, maps: "https://www.google.com/maps/search/?api=1&query=Cimitero+di+Sulmona", num: "VII", latino: "Requies", ita: "Il riposo",
    luogo: "Cimitero monumentale", img: "img/ovidio.jpg", quieto: true,
    confetto: { nome: "di luce", colore: "#FFF4C2" },
    intro: "Requies vuol dire riposo. Qui si cammina piano e si parla sottovoce, perché è il luogo dove riposano le persone di Sulmona e dove le famiglie vengono a ricordarle. Fermati davanti al grande ingresso con le colonne e inquadralo.",
    pianoB: { domanda: "Guarda in alto, sopra l'ingresso: quale parola latina c'è scritta?", opzioni: ["PAX", "LUX", "REX"], giusta: 0,
              bravo: "PAX vuol dire pace. È la parola perfetta per il luogo del riposo." },
    scena: [
      ["sulmino", "Ovidio, perché finiamo il viaggio proprio qui?"],
      ["ovidio", "Perché la vita è un grande cerchio, piccolo viaggiatore. Hai visto la nascita, le nozze, lo stare insieme, il ricordo e l'arte. Questo è il luogo del riposo."],
      ["sulmino", "Cosa c'è scritto sopra l'ingresso?"],
      ["ovidio", "PAX, pace. Qui dentro, tra i cipressi, le famiglie hanno costruito cappelle per ricordare i loro cari. Una ha perfino la forma di una piramide, come quelle degli antichi Egizi: per loro voleva dire per sempre."],
      ["sulmino", "Allora le storie non finiscono mai?"],
      ["ovidio", "Proprio così. Ogni vita arriva al riposo, ma le persone che amiamo restano nei nostri ricordi, nelle storie che raccontiamo e nel bene che ci hanno insegnato."]
    ],
    gioco: { tipo: "finale" },
    uscita: ""
  }
];
