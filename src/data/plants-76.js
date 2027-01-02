// The 76 plants added in January 2027 (plants.js puts them after the first 24). Same fields as there.
//  plantnet.names = other scientific names of the same plant. alsoCounts = close relatives and garden hybrids that open the same card.
//  Months are general knowledge for south-east Brazil. An empty list = nobody would notice it, so there is no stamp for it.
export const MORE_PLANTS = [
  {
    id: 'cambara', short: 'Cambará', copies: 0, rarity: 1, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Cambará', en: 'Lantana' }, sci: 'Lantana camara',
    hint: { pt: 'Florzinhas em buquê redondo, com amarelo, laranja e rosa juntos. A folha arranha e cheira forte.', en: 'Tiny flowers in round bunches, with yellow, orange and pink together. The leaf is rough and smells strong.' },
    fact: { pt: 'A flor muda de cor com a idade, e as borboletas usam a cor para saber onde ainda há néctar.', en: 'Each flower changes colour as it ages, and butterflies use the colour to find the ones that still have nectar.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4], fruit: [1, 2, 3, 4, 5] }
  },
  {
    id: 'vedelia', short: 'Vedélia', copies: 0, rarity: 1, set: 'flores-e-folhagens',
    name: { pt: 'Vedélia', en: 'Creeping daisy (Vedélia)' }, sci: 'Sphagneticola trilobata',
    hint: { pt: 'Tapete verde rasteiro cheio de margaridinhas amarelas. Muito comum em canteiros e barrancos.', en: 'A low green carpet full of small yellow daisies. Very common in flower beds and on slopes.' },
    fact: { pt: 'Cada pedaço do caule que toca o chão cria raiz, por isso ela segura bem a terra dos barrancos.', en: 'Every piece of stem that touches the ground grows roots, so it holds the soil of a slope in place.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4, 5], fruit: [] },
    plantnet: { names: ['Wedelia trilobata', 'Wedelia paludosa'], alsoCounts: [] }
  },
  {
    id: 'ruelia', short: 'Ruélia-roxa', copies: 0, rarity: 1, set: 'flores-e-folhagens',
    name: { pt: 'Ruélia-roxa', en: 'Mexican petunia (Ruélia)' }, sci: 'Ruellia simplex',
    hint: { pt: 'Flores roxas em forma de trombeta, caules escuros e folhas compridas e estreitas.', en: 'Purple trumpet flowers, dark stems and long, narrow leaves.' },
    fact: { pt: 'Cada flor dura só um dia, mas de manhã já há outras abertas.', en: 'Each flower lasts only one day, but new ones are open the next morning.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4, 5], fruit: [] },
    plantnet: { names: ['Ruellia angustifolia', 'Ruellia brittoniana', 'Ruellia coerulea', 'Ruellia tweedieana'], alsoCounts: [] }
  },
  {
    id: 'biri', short: 'Biri', copies: 0, rarity: 1, set: 'flores-e-folhagens',
    name: { pt: 'Biri', en: 'Canna lily (Biri)' }, sci: 'Canna indica',
    hint: { pt: 'Folhas grandes como as da bananeira e flores vermelhas, laranja ou amarelas no alto do caule.', en: 'Big leaves like a banana plant, with red, orange or yellow flowers at the top of the stem.' },
    fact: { pt: 'As sementes são tão duras e redondas que viram contas de colar e recheio de chocalho.', en: 'Its seeds are so hard and round that people use them as beads and inside rattles.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4], fruit: [1, 2, 3, 4, 5] },
    plantnet: { names: ['Canna edulis', 'Canna coccinea'], alsoCounts: ['Canna × generalis', 'Canna × hybrida', 'Canna glauca'] }
  },
  {
    id: 'begonia', short: 'Begônia', copies: 0, rarity: 1, set: 'flores-e-folhagens',
    name: { pt: 'Begônia', en: 'Wax begonia (Begônia)' }, sci: 'Begonia cucullata',
    hint: { pt: 'Plantinha de folhas redondas e brilhantes, como enceradas, com flores rosa, brancas ou vermelhas.', en: 'A small plant with round, shiny leaves that look waxed, and pink, white or red flowers.' },
    fact: { pt: 'Flores macho e fêmea nascem na mesma planta. A fêmea tem três asinhas atrás das pétalas.', en: 'Male and female flowers grow on the same plant. The female one has three little wings behind its petals.' },
    months: { flower: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fruit: [] },
    plantnet: { names: ['Begonia semperflorens', 'Begonia × semperflorens-cultorum', 'Begonia semperflorens-cultorum'], alsoCounts: [] }
  },
  {
    id: 'iris', short: 'Íris-da-praia', copies: 0, rarity: 2, set: 'flores-e-folhagens',
    name: { pt: 'Íris-da-praia', en: 'Walking iris (Íris-da-praia)' }, sci: 'Trimezia candida',
    hint: { pt: 'Folhas em leque, como espadas, e flores brancas com o centro roxo e listrado.', en: 'Leaves in a fan, like swords, and white flowers with a striped purple centre.' },
    fact: { pt: 'Depois da flor nasce uma mudinha na ponta da haste. Ela se dobra até o chão e cria raiz: a planta "anda".', en: 'After the flower, a baby plant grows at the tip of the stem. It bends down and takes root, so the plant "walks".' },
    months: { flower: [9, 10, 11, 12, 1], fruit: [] },
    plantnet: { names: ['Neomarica candida'], alsoCounts: ['Neomarica gracilis', 'Trimezia gracilis', 'Neomarica northiana', 'Trimezia northiana'] }
  },
  {
    id: 'barba-de-velho', short: 'Barba-de-velho', copies: 0, rarity: 2, set: 'moradoras-do-alto',
    name: { pt: 'Barba-de-velho', en: 'Spanish moss (Barba-de-velho)' }, sci: 'Tillandsia usneoides',
    hint: { pt: 'Fios cinza-prateados pendurados nos galhos, como uma barba comprida.', en: 'Silver-grey threads hanging from the branches, like a long beard.' },
    fact: { pt: 'Não tem raízes: bebe a água do ar pelas escaminhas das folhas. É parente do abacaxi!', en: 'It has no roots: it drinks water from the air through tiny scales on its leaves. It is a cousin of the pineapple!' },
    months: { flower: [10, 11, 12, 1], fruit: [] }
  },
  {
    id: 'abacaxi', short: 'Abacaxi', copies: 0, rarity: 2, set: 'frutas-nativas',
    name: { pt: 'Abacaxi', en: 'Pineapple (Abacaxi)' }, sci: 'Ananas comosus',
    hint: { pt: 'Roseta de folhas duras e compridas, com o fruto coroado bem no meio.', en: 'A rosette of long, stiff leaves, with the crowned fruit right in the middle.' },
    fact: { pt: 'Um abacaxi é feito de muitas frutinhas grudadas. Cada "olho" da casca já foi uma flor.', en: 'One pineapple is made of many small fruits joined together. Every "eye" on its skin was once a flower.' },
    months: { flower: [6, 7, 8, 9], fruit: [11, 12, 1, 2] }
  },
  {
    id: 'mandacaru', short: 'Mandacaru', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Mandacaru', en: 'Mandacaru cactus' }, sci: 'Cereus jamacaru',
    hint: { pt: 'Cacto alto, com braços para cima como um candelabro, e grandes flores brancas.', en: 'A tall cactus with arms pointing up like a candle holder, and big white flowers.' },
    fact: { pt: 'A flor abre à noite e murcha de manhã. No sertão dizem que, quando ele floresce, a chuva está chegando.', en: 'The flower opens at night and closes in the morning. In the dry north-east, people say its bloom means rain is coming.' },
    months: { flower: [10, 11, 12, 1, 2], fruit: [1, 2, 3, 4] },
    plantnet: { names: [], alsoCounts: ['Cereus hildmannianus', 'Cereus peruvianus'] }
  },
  {
    id: 'caraguata', short: 'Caraguatá-roxo', copies: 0, rarity: 3, set: 'moradoras-do-alto',
    name: { pt: 'Caraguatá-roxo', en: 'Caraguatá bromeliad' }, sci: 'Aechmea distichantha',
    hint: { pt: 'Bromélia de folhas com espinhos na borda e uma haste rosa com florzinhas roxas.', en: 'A bromeliad with spiny leaf edges and a pink stem with small purple flowers.' },
    fact: { pt: 'A água da chuva fica guardada entre as folhas e vira casa de sapinhos e insetos.', en: 'Rainwater stays between its leaves and becomes a home for tiny frogs and insects.' },
    months: { flower: [6, 7, 8, 9, 10], fruit: [] }
  },
  {
    id: 'bananeira-do-mato', short: 'Bananeira-do-mato', copies: 0, rarity: 1, set: 'flores-e-folhagens',
    name: { pt: 'Bananeira-do-mato', en: 'Hanging lobster claw (Bananeira-do-mato)' }, sci: 'Heliconia rostrata',
    hint: { pt: 'Cachos pendurados, vermelhos com a borda amarela, entre folhas de bananeira.', en: 'Hanging chains, red with yellow edges, among banana-like leaves.' },
    fact: { pt: 'A parte colorida não é a flor: são folhas especiais que guardam as flores. Os beija-flores sabem onde procurar.', en: 'The colourful part is not the flower: these are special leaves that hold the flowers. Hummingbirds know where to look.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [] }
  },
  {
    id: 'maracuja', short: 'Maracujá', copies: 0, rarity: 2, set: 'frutas-nativas',
    name: { pt: 'Maracujá', en: 'Passion fruit (Maracujá)' }, sci: 'Passiflora edulis',
    hint: { pt: 'Trepadeira com gavinhas enroladas, folhas de três pontas e flor branca com uma coroa de fios roxos.', en: 'A climber with curly tendrils, three-pointed leaves and a white flower with a crown of purple threads.' },
    fact: { pt: 'Quem leva o pólen de uma flor à outra é a mamangava, uma abelha grande. Sem ela, quase não há fruto.', en: 'The big carpenter bee (mamangava) carries its pollen from flower to flower. Without it there is almost no fruit.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4], fruit: [12, 1, 2, 3, 4, 5, 6] }
  },
  {
    id: 'alamanda', short: 'Alamanda', copies: 0, rarity: 1, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Alamanda', en: 'Golden trumpet (Alamanda)' }, sci: 'Allamanda cathartica',
    hint: { pt: 'Flores amarelas grandes em forma de trombeta e folhas brilhantes em grupos de quatro.', en: 'Big yellow trumpet flowers and shiny leaves in groups of four.' },
    fact: { pt: 'É linda, mas tem um leite branco tóxico: olhe, fotografe e não toque na seiva.', en: 'It is beautiful, but its white sap is toxic: look, take a photo and do not touch the sap.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4, 5], fruit: [] }
  },
  {
    id: 'araucaria', short: 'Araucária', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Araucária', en: 'Paraná pine (Araucária)' }, sci: 'Araucaria angustifolia',
    hint: { pt: 'Pinheiro em forma de taça, com galhos só no alto e folhas duras que espetam.', en: 'A pine shaped like a cup, with branches only at the top and stiff, prickly leaves.' },
    fact: { pt: 'A gralha-azul enterra pinhões para comer depois. Os que ela esquece viram novas araucárias.', en: 'The azure jay buries its seeds to eat later. The ones it forgets grow into new trees.' },
    months: { flower: [], fruit: [4, 5, 6, 7] }
  },
  {
    id: 'mulungu', short: 'Mulungu', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Mulungu', en: 'Coral tree (Mulungu)' }, sci: 'Erythrina speciosa',
    hint: { pt: 'No inverno, perde as folhas e mostra cachos vermelhos em pé, como candelabros.', en: 'In winter it drops its leaves and shows red spikes standing up like candle holders.' },
    fact: { pt: 'Floresce no frio, quando há pouca comida, e alimenta beija-flores e outros passarinhos.', en: 'It blooms in the cold months, when food is scarce, and feeds hummingbirds and other birds.' },
    months: { flower: [6, 7, 8, 9], fruit: [9, 10, 11] }
  },
  {
    id: 'cajueiro', short: 'Cajueiro', copies: 0, rarity: 3, set: 'frutas-nativas',
    name: { pt: 'Cajueiro', en: 'Cashew tree (Cajueiro)' }, sci: 'Anacardium occidentale',
    hint: { pt: 'Árvore de galhos tortos, com o caju amarelo ou vermelho e a castanha pendurada embaixo.', en: 'A tree with twisted branches and yellow or red cashew apples, with the nut hanging below.' },
    fact: { pt: 'O fruto de verdade é a castanha. A parte suculenta é o cabinho da flor, que engordou.', en: 'The real fruit is the nut. The juicy part is the flower’s stalk, grown fat.' },
    months: { flower: [6, 7, 8, 9, 10], fruit: [9, 10, 11, 12, 1] }
  },
  {
    id: 'butia', short: 'Butiá', copies: 0, rarity: 3, set: 'palmeiras',
    name: { pt: 'Butiá', en: 'Jelly palm (Butiá)' }, sci: 'Butia odorata',
    hint: { pt: 'Palmeira baixa de folhas cinza-azuladas bem curvadas e coquinhos amarelo-alaranjados.', en: 'A short palm with grey-blue leaves that arch down, and yellow-orange fruit.' },
    fact: { pt: 'Os coquinhos são doces e azedinhos e viram suco, geleia e licor no Sul do Brasil.', en: 'Its fruit is sweet and sour, and becomes juice, jam and liqueur in the south of Brazil.' },
    months: { flower: [9, 10, 11, 12], fruit: [12, 1, 2, 3, 4] },
    plantnet: { names: [], alsoCounts: ['Butia capitata', 'Butia eriospatha'] }
  },
  {
    id: 'xaxim', short: 'Xaxim', copies: 0, rarity: 4, set: 'gigantes-da-mata',
    name: { pt: 'Xaxim', en: 'Tree fern (Xaxim)' }, sci: 'Dicksonia sellowiana',
    hint: { pt: 'Samambaia que virou árvore: tronco peludo e escuro com uma coroa de folhas enormes.', en: 'A fern that became a tree: a dark, hairy trunk with a crown of huge leaves.' },
    fact: { pt: 'Cresce só alguns centímetros por ano. Foi tão cortada para fazer vasos que hoje é protegida.', en: 'It grows only a few centimetres a year. So many were cut to make plant pots that it is now protected.' },
    months: { flower: [], fruit: [] }
  },
  {
    id: 'brinco-de-princesa', short: 'Brinco-de-princesa', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Brinco-de-princesa', en: 'Fuchsia (Brinco-de-princesa)' }, sci: 'Fuchsia regia',
    hint: { pt: 'Flores penduradas como brincos, com a parte de fora vermelha e o miolo roxo.', en: 'Flowers hanging like earrings, red on the outside and purple in the middle.' },
    fact: { pt: 'É a flor-símbolo do Rio Grande do Sul. O beija-flor bebe nela sem pousar.', en: 'It is the symbol flower of Rio Grande do Sul. Hummingbirds drink from it while flying.' },
    months: { flower: [10, 11, 12, 1, 2, 3], fruit: [] },
    plantnet: { names: [], alsoCounts: ['Fuchsia × hybrida', 'Fuchsia hybrida', 'Fuchsia magellanica'] }
  },
  {
    id: 'gengibre-azul', short: 'Gengibre-azul', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Gengibre-azul', en: 'Blue ginger (Gengibre-azul)' }, sci: 'Dichorisandra thyrsiflora',
    hint: { pt: 'Espigas de flores azul-violeta no alto de caules que parecem de gengibre.', en: 'Spikes of violet-blue flowers on top of stems that look like ginger.' },
    fact: { pt: 'O nome engana: não é gengibre. É parente da trapoeraba.', en: 'The name is a trick: it is not a ginger at all. It is a cousin of the spiderwort.' },
    months: { flower: [2, 3, 4, 5, 6], fruit: [] }
  },
  {
    id: 'cana-de-macaco', short: 'Cana-de-macaco', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Cana-de-macaco', en: 'Spiral ginger (Cana-de-macaco)' }, sci: 'Costus spiralis',
    hint: { pt: 'Folhas que sobem em espiral ao redor do caule e uma pinha vermelha na ponta.', en: 'Leaves that climb in a spiral around the stem, with a red cone at the tip.' },
    fact: { pt: 'Parece uma escada em caracol: cada folha nasce um pouco ao lado da anterior.', en: 'It looks like a spiral staircase: each leaf grows a little to the side of the last one.' },
    months: { flower: [10, 11, 12, 1, 2, 3], fruit: [] },
    plantnet: { names: [], alsoCounts: ['Costus spicatus'] }
  },
  {
    id: 'onze-horas', short: 'Onze-horas', copies: 0, rarity: 2, set: 'flores-e-folhagens',
    name: { pt: 'Onze-horas', en: 'Moss rose (Onze-horas)' }, sci: 'Portulaca grandiflora',
    hint: { pt: 'Plantinha rasteira de folhas gordinhas e flores muito coloridas, que só abrem com sol.', en: 'A low plant with plump little leaves and very bright flowers that open only in the sun.' },
    fact: { pt: 'O nome vem da hora em que as flores costumam abrir: perto das onze da manhã.', en: 'Its Portuguese name means "eleven o’clock", close to the time its flowers usually open.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [] }
  },
  {
    id: 'pingo-de-sangue', short: 'Pingo-de-sangue', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Pingo-de-sangue', en: 'Red ruellia (Pingo-de-sangue)' }, sci: 'Ruellia brevifolia',
    hint: { pt: 'Arbustinho de sombra com flores vermelhas em tubo, barrigudinhas no meio.', en: 'A small shade plant with red, tube-shaped flowers that bulge in the middle.' },
    fact: { pt: 'Quando seca, a cápsula estoura e atira as sementes longe da planta-mãe.', en: 'When its seed pod dries, it pops and throws the seeds away from the mother plant.' },
    months: { flower: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fruit: [] },
    plantnet: { names: ['Ruellia graecizans', 'Ruellia amoena'], alsoCounts: [] }
  },
  {
    id: 'trapoeraba', short: 'Trapoeraba-branca', copies: 0, rarity: 1, set: 'flores-e-folhagens',
    name: { pt: 'Trapoeraba-branca', en: 'Small-leaf spiderwort (Trapoeraba)' }, sci: 'Tradescantia fluminensis',
    hint: { pt: 'Tapete de folhas ovais na sombra, com florzinhas brancas de três pétalas.', en: 'A carpet of oval leaves in the shade, with little white flowers of three petals.' },
    fact: { pt: 'O pelinho branco do miolo da flor engana insetos, que pensam ser pólen.', en: 'The fluffy white hairs in the flower trick insects, which take them for pollen.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [] }
  },
  {
    id: 'dormideira', short: 'Dormideira', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Dormideira', en: 'Sensitive plant (Dormideira)' }, sci: 'Mimosa pudica',
    hint: { pt: 'Folhinhas que se fecham quando você toca nelas, e pompons cor-de-rosa.', en: 'Little leaves that fold when you touch them, and pink pom-pom flowers.' },
    fact: { pt: 'Ela fecha as folhas em segundos para parecer murcha e sem graça para quem quer comê-la.', en: 'It folds its leaves within seconds, so it looks wilted and boring to animals that want to eat it.' },
    months: { flower: [10, 11, 12, 1, 2, 3, 4, 5], fruit: [2, 3, 4, 5, 6] }
  },
  {
    id: 'aguape', short: 'Aguapé', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Aguapé', en: 'Water hyacinth (Aguapé)' }, sci: 'Pontederia crassipes',
    hint: { pt: 'Planta que flutua em lagos, com flores lilás e um olho amarelo na pétala de cima.', en: 'A plant that floats on lakes, with lilac flowers and a yellow eye on the top petal.' },
    fact: { pt: 'Os cabos das folhas são cheios de ar, como boias. É assim que ela não afunda.', en: 'Its leaf stalks are full of air, like little floats. That is how it stays on the water.' },
    months: { flower: [10, 11, 12, 1, 2, 3, 4], fruit: [] },
    plantnet: { names: ['Eichhornia crassipes'], alsoCounts: [] }
  },
  {
    id: 'salsa-da-praia', short: 'Salsa-da-praia', copies: 0, rarity: 4, set: 'flores-e-folhagens',
    name: { pt: 'Salsa-da-praia', en: 'Beach morning glory (Salsa-da-praia)' }, sci: 'Ipomoea pes-caprae',
    hint: { pt: 'Trepadeira que corre pela areia da praia, com folhas em forma de pegada de cabra.', en: 'A vine that runs over beach sand, with leaves shaped like a goat’s footprint.' },
    fact: { pt: 'Segura a areia das dunas, e suas sementes viajam pelo mar boiando até outras praias.', en: 'It holds the sand of the dunes, and its seeds float across the sea to other beaches.' },
    months: { flower: [10, 11, 12, 1, 2, 3, 4], fruit: [] }
  },
  {
    id: 'cipo-de-sao-joao', short: 'Cipó-de-são-joão', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Cipó-de-são-joão', en: 'Flame vine (Cipó-de-são-joão)' }, sci: 'Pyrostegia venusta',
    hint: { pt: 'Trepadeira coberta de tubos cor de laranja em pleno inverno.', en: 'A climber covered in orange tubes in the middle of winter.' },
    fact: { pt: 'Floresce na época das festas juninas, e daí vem o nome.', en: 'It blooms around the June festivals of Saint John, which gave it its name.' },
    months: { flower: [5, 6, 7, 8, 9], fruit: [] },
    plantnet: { names: ['Pyrostegia ignea'], alsoCounts: [] }
  },
  {
    id: 'sininho', short: 'Sininho', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Sininho', en: 'Chinese lantern (Sininho)' }, sci: 'Callianthe picta',
    hint: { pt: 'Flores laranja com veias vermelhas, penduradas como sinos. As folhas lembram as do bordo.', en: 'Orange flowers with red veins, hanging like bells. The leaves look like maple leaves.' },
    fact: { pt: 'Apesar do nome em inglês, "lanterna chinesa", ela é do Sul do Brasil e dos países vizinhos.', en: 'Its English name says "Chinese", but it comes from southern Brazil and its neighbours.' },
    months: { flower: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fruit: [] },
    plantnet: { names: ['Abutilon pictum', 'Abutilon striatum'], alsoCounts: ['Callianthe × hybrida', 'Abutilon × hybridum', 'Abutilon hybridum'] }
  },
  {
    id: 'justicia-rosa', short: 'Justícia-rosa', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Justícia-rosa', en: 'Brazilian plume (Justícia-rosa)' }, sci: 'Justicia carnea',
    hint: { pt: 'Plumas cor-de-rosa bem cheias no alto de um arbusto que gosta de sombra.', en: 'Full pink plumes on top of a shrub that likes the shade.' },
    fact: { pt: 'Cada pluma é um buquê de flores em tubo, do tamanho certo para o bico do beija-flor.', en: 'Each plume is a bunch of tube-shaped flowers, just the right size for a hummingbird’s beak.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [] },
    plantnet: { names: ['Jacobinia carnea'], alsoCounts: [] }
  },
  {
    id: 'imbe-furado', short: 'Imbé-furado', copies: 0, rarity: 2, set: 'moradoras-do-alto',
    name: { pt: 'Imbé-furado', en: 'Swiss cheese vine (Imbé-furado)' }, sci: 'Monstera adansonii',
    hint: { pt: 'Trepadeira de folhas cheias de furos ovais, como queijo suíço.', en: 'A climber whose leaves are full of oval holes, like Swiss cheese.' },
    fact: { pt: 'Uma ideia dos cientistas: os furos deixam a mesma folha pegar luz em uma área maior da mata escura.', en: 'One idea from scientists: the holes let the same leaf catch light over a wider area of the dark forest.' },
    months: { flower: [9, 10, 11, 12], fruit: [] }
  },
  {
    id: 'aroeira-salsa', short: 'Aroeira-salsa', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Aroeira-salsa', en: 'Peruvian pepper tree (Aroeira-salsa)' }, sci: 'Schinus molle',
    hint: { pt: 'Galhos finos que caem como os do chorão, com folhinhas estreitas e bolinhas rosa.', en: 'Thin branches that hang like a willow’s, with narrow leaflets and little pink berries.' },
    fact: { pt: 'Amasse uma folhinha: ela cheira a pimenta. É prima da aroeira da pimenta-rosa.', en: 'Crush a leaflet: it smells of pepper. It is a cousin of the pink pepper tree.' },
    months: { flower: [8, 9, 10, 11], fruit: [12, 1, 2, 3] },
    plantnet: { names: ['Schinus areira'], alsoCounts: [] }
  },
  {
    id: 'corticeira', short: 'Corticeira', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Corticeira', en: 'Cockspur coral tree (Corticeira)' }, sci: 'Erythrina crista-galli',
    hint: { pt: 'Cachos de flores vermelhas grandes, de casca grossa e enrugada, perto da água.', en: 'Bunches of big red flowers on a tree with thick, wrinkled bark, often near water.' },
    fact: { pt: 'É a flor nacional da Argentina e do Uruguai, e cresce também no Sul do Brasil.', en: 'It is the national flower of Argentina and Uruguay, and it also grows wild in southern Brazil.' },
    months: { flower: [9, 10, 11, 12, 1, 2], fruit: [1, 2, 3, 4] }
  },
  {
    id: 'abrico-de-macaco', short: 'Abricó-de-macaco', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Abricó-de-macaco', en: 'Cannonball tree (Abricó-de-macaco)' }, sci: 'Couroupita guianensis',
    hint: { pt: 'Flores rosa e perfumadas e bolas marrons enormes, presas direto no tronco.', en: 'Scented pink flowers and huge brown balls, growing straight from the trunk.' },
    fact: { pt: 'Os frutos parecem balas de canhão e fazem barulho quando caem. Não fique embaixo!', en: 'Its fruits look like cannonballs and make a bang when they fall. Do not stand underneath!' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [12, 1, 2, 3, 4, 5] }
  },
  {
    id: 'cacaueiro', short: 'Cacaueiro', copies: 0, rarity: 4, set: 'frutas-nativas',
    name: { pt: 'Cacaueiro', en: 'Cocoa tree (Cacaueiro)' }, sci: 'Theobroma cacao',
    hint: { pt: 'Frutos amarelos ou avermelhados, com gomos, presos no tronco e nos galhos grossos.', en: 'Ribbed yellow or reddish pods, growing on the trunk and thick branches.' },
    fact: { pt: 'Dentro de cada fruto há dezenas de sementes. Torradas e moídas, elas viram chocolate.', en: 'Inside each pod there are dozens of seeds. Roasted and ground, they become chocolate.' },
    months: { flower: [11, 12, 1, 2, 3, 4], fruit: [4, 5, 6, 7, 8, 9] }
  },
  {
    id: 'urucum', short: 'Urucum', copies: 0, rarity: 2, set: 'frutas-nativas',
    name: { pt: 'Urucum', en: 'Annatto (Urucum)' }, sci: 'Bixa orellana',
    hint: { pt: 'Cachos de frutos vermelhos e peludos, como ouriços macios, e flores rosa-claras.', en: 'Bunches of red, hairy pods like soft hedgehogs, and pale pink flowers.' },
    fact: { pt: 'Das sementes sai a tinta vermelha que povos indígenas usam no corpo. É também o colorau da cozinha.', en: 'Its seeds give the red paint that Indigenous peoples wear on their skin. It also colours food, as colorau.' },
    months: { flower: [11, 12, 1, 2, 3], fruit: [3, 4, 5, 6, 7] }
  },
  {
    id: 'goiaba-serrana', short: 'Goiaba-serrana', copies: 0, rarity: 4, set: 'frutas-nativas',
    name: { pt: 'Goiaba-serrana', en: 'Pineapple guava (Goiaba-serrana)' }, sci: 'Feijoa sellowiana',
    hint: { pt: 'Folhas prateadas por baixo e flores com um tufo de fios vermelhos.', en: 'Leaves that are silver underneath, and flowers with a tuft of red threads.' },
    fact: { pt: 'As pétalas são doces e dá para comer. Na Nova Zelândia o fruto é um sucesso, com o nome de feijoa.', en: 'Its petals are sweet and can be eaten. The fruit is a hit in New Zealand, where it is called feijoa.' },
    months: { flower: [9, 10, 11, 12], fruit: [3, 4, 5] },
    plantnet: { names: ['Acca sellowiana'], alsoCounts: [] }
  },
  {
    id: 'buriti', short: 'Buriti', copies: 0, rarity: 4, set: 'palmeiras',
    name: { pt: 'Buriti', en: 'Moriche palm (Buriti)' }, sci: 'Mauritia flexuosa',
    hint: { pt: 'Palmeira alta com folhas abertas em leque e frutos cobertos de escamas vermelhas.', en: 'A tall palm with fan-shaped leaves and fruit covered in red scales.' },
    fact: { pt: 'Onde há buriti, há água: ele cresce nas veredas do Cerrado, com os pés molhados.', en: 'Where there is a buriti, there is water: it grows along the wet paths of the Cerrado.' },
    months: { flower: [12, 1, 2, 3, 4], fruit: [10, 11, 12, 1, 2, 3] }
  },
  {
    id: 'begonia-maculata', short: 'Begônia-maculata', copies: 0, rarity: 4, set: 'flores-e-folhagens',
    name: { pt: 'Begônia-maculata', en: 'Polka dot begonia (Begônia-maculata)' }, sci: 'Begonia maculata',
    hint: { pt: 'Folhas compridas com bolinhas prateadas em cima e vermelho-escuras embaixo.', en: 'Long leaves with silver dots on top and dark red underneath.' },
    fact: { pt: 'É da Mata Atlântica, mas faz sucesso nas salas do mundo inteiro.', en: 'It comes from the Atlantic Forest, but it is loved in living rooms all over the world.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4], fruit: [] }
  },
  {
    id: 'lantana-lilas', short: 'Lantana-lilás', copies: 0, rarity: 2, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Lantana-lilás', en: 'Trailing lantana (Lantana-lilás)' }, sci: 'Lantana montevidensis',
    hint: { pt: 'Arbusto baixo que se espalha, com buquezinhos lilás e folhas ásperas.', en: 'A low, spreading shrub with little lilac bunches and rough leaves.' },
    fact: { pt: 'Floresce quase o ano todo e está sempre cercada de borboletas.', en: 'It blooms almost all year and always has butterflies around it.' },
    months: { flower: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fruit: [] },
    plantnet: { names: ['Lantana sellowiana'], alsoCounts: [] }
  },
  {
    id: 'dama-da-noite', short: 'Dama-da-noite', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Dama-da-noite', en: 'Moonflower (Dama-da-noite)' }, sci: 'Ipomoea alba',
    hint: { pt: 'Trepadeira de folhas em coração e flores brancas enormes, que abrem ao anoitecer.', en: 'A climber with heart-shaped leaves and huge white flowers that open at dusk.' },
    fact: { pt: 'A flor se abre em poucos minutos, perfuma a noite para as mariposas e murcha de manhã.', en: 'The flower opens in a few minutes, scents the night for moths and fades in the morning.' },
    months: { flower: [11, 12, 1, 2, 3, 4, 5], fruit: [] }
  },
  {
    id: 'viuvinha', short: 'Viuvinha', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Viuvinha', en: 'Queen’s wreath (Viuvinha)' }, sci: 'Petrea volubilis',
    hint: { pt: 'Trepadeira com cachos de estrelinhas azul-arroxeadas e folhas ásperas como lixa.', en: 'A climber with chains of blue-purple stars and leaves as rough as sandpaper.' },
    fact: { pt: 'A estrelinha mais clara fica depois que a flor cai e ajuda a semente a girar no vento.', en: 'The paler star stays after the flower falls and helps the seed spin in the wind.' },
    months: { flower: [8, 9, 10, 11], fruit: [] }
  },
  {
    id: 'unha-de-gato', short: 'Unha-de-gato', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Unha-de-gato', en: 'Cat’s claw vine (Unha-de-gato)' }, sci: 'Dolichandra unguis-cati',
    hint: { pt: 'Trepadeira que cobre muros, com flores amarelas em trombeta na primavera.', en: 'A climber that covers walls, with yellow trumpet flowers in spring.' },
    fact: { pt: 'Ela sobe com ganchinhos de três pontas, iguais às unhas de um gato.', en: 'It climbs with tiny three-pointed hooks, just like a cat’s claws.' },
    months: { flower: [8, 9, 10, 11], fruit: [] },
    plantnet: { names: ['Macfadyena unguis-cati', 'Doxantha unguis-cati'], alsoCounts: [] }
  },
  {
    id: 'salvia-azul', short: 'Sálvia-azul', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Sálvia-azul', en: 'Blue anise sage (Sálvia-azul)' }, sci: 'Salvia guaranitica',
    hint: { pt: 'Flores azul-escuras em tubo, com a base quase preta, e folhas de cheiro suave.', en: 'Dark blue tube flowers with an almost black base, and softly scented leaves.' },
    fact: { pt: 'O nome guaranitica lembra o povo Guarani, da região onde ela cresce.', en: 'Its name, guaranitica, points to the Guarani people, from the region where it grows.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4], fruit: [] }
  },
  {
    id: 'salvia-vermelha', short: 'Sálvia-vermelha', copies: 0, rarity: 2, set: 'flores-e-folhagens',
    name: { pt: 'Sálvia-vermelha', en: 'Scarlet sage (Sálvia-vermelha)' }, sci: 'Salvia splendens',
    hint: { pt: 'Espigas de um vermelho bem forte, muito usadas em canteiros.', en: 'Bright red spikes, very common in flower beds.' },
    fact: { pt: 'É brasileira e enfeita jardins do mundo inteiro. Os beija-flores adoram o vermelho.', en: 'It is Brazilian and decorates gardens all over the world. Hummingbirds love its red.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4, 5], fruit: [] }
  },
  {
    id: 'lanterninha', short: 'Lanterninha', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Lanterninha', en: 'Trailing abutilon (Lanterninha)' }, sci: 'Callianthe megapotamica',
    hint: { pt: 'Flores que parecem lanternas: balão vermelho em cima e saia amarela embaixo.', en: 'Flowers that look like lanterns: a red balloon on top and a yellow skirt below.' },
    fact: { pt: 'O "megapotamica" do nome quer dizer "do rio grande": ela vem do Rio Grande do Sul.', en: 'The "megapotamica" in its name means "from the big river": it comes from Rio Grande do Sul.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4], fruit: [] },
    plantnet: { names: ['Abutilon megapotamicum'], alsoCounts: [] }
  },
  {
    id: 'dipladenia', short: 'Dipladênia', copies: 0, rarity: 2, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Dipladênia', en: 'Dipladênia' }, sci: 'Mandevilla sanderi',
    hint: { pt: 'Trepadeira de vaso, com folhas brilhantes e flores rosa ou vermelhas em trombeta.', en: 'A climber often kept in pots, with shiny leaves and pink or red trumpet flowers.' },
    fact: { pt: 'Na natureza ela vive nas montanhas de pedra do Rio de Janeiro, e por isso aguenta sol e vento.', en: 'In the wild it lives on the rocky mountains of Rio de Janeiro, so it handles sun and wind.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3, 4, 5], fruit: [] },
    plantnet: { names: [], alsoCounts: ['Mandevilla × amabilis', 'Mandevilla splendens'] }
  },
  {
    id: 'caete', short: 'Caeté-vermelho', copies: 0, rarity: 4, set: 'flores-e-folhagens',
    name: { pt: 'Caeté-vermelho', en: 'Red heliconia (Caeté-vermelho)' }, sci: 'Heliconia farinosa',
    hint: { pt: 'Folhas de bananeira e uma haste em pé com "barquinhos" vermelhos.', en: 'Banana-like leaves and an upright stem with little red "boats".' },
    fact: { pt: 'Os barquinhos juntam água da chuva e protegem as flores dos insetos.', en: 'The little boats collect rainwater and protect the flowers from insects.' },
    months: { flower: [10, 11, 12, 1, 2, 3], fruit: [] },
    plantnet: { names: ['Heliconia velloziana'], alsoCounts: [] }
  },
  {
    id: 'acucena', short: 'Açucena', copies: 0, rarity: 3, set: 'flores-e-folhagens',
    name: { pt: 'Açucena', en: 'Barbados lily (Açucena)' }, sci: 'Hippeastrum puniceum',
    hint: { pt: 'Duas ou mais flores grandes cor de laranja no alto de uma haste sem folhas.', en: 'Two or more big orange flowers at the top of a leafless stem.' },
    fact: { pt: 'Passa a seca escondida em um bulbo, como uma cebola, e volta com a chuva.', en: 'It hides from the dry months in a bulb, like an onion, and comes back with the rain.' },
    months: { flower: [8, 9, 10, 11], fruit: [] },
    plantnet: { names: ['Hippeastrum equestre'], alsoCounts: [] }
  },
  {
    id: 'vitoria-regia', short: 'Vitória-régia', copies: 0, rarity: 4, set: 'flores-e-folhagens',
    name: { pt: 'Vitória-régia', en: 'Giant water lily (Vitória-régia)' }, sci: 'Victoria amazonica',
    hint: { pt: 'Folhas redondas gigantes que flutuam, com a borda virada para cima como uma bandeja.', en: 'Giant round leaves that float, with edges turned up like a tray.' },
    fact: { pt: 'A flor abre branca na primeira noite e cor-de-rosa na segunda.', en: 'Its flower is white on the first night and pink on the second.' },
    months: { flower: [12, 1, 2, 3, 4, 5], fruit: [] }
  },
  {
    id: 'araca', short: 'Araçá', copies: 0, rarity: 2, set: 'frutas-nativas',
    name: { pt: 'Araçá', en: 'Strawberry guava (Araçá)' }, sci: 'Psidium cattleyanum',
    hint: { pt: 'Parece uma goiabeira pequena: tronco liso que descasca e frutinhas vermelhas ou amarelas.', en: 'It looks like a small guava tree: smooth, peeling bark and little red or yellow fruits.' },
    fact: { pt: 'É prima da goiaba, com frutinhas mais azedinhas. Passarinhos levam as sementes para longe.', en: 'It is a cousin of the guava, with sharper little fruits. Birds carry its seeds far away.' },
    months: { flower: [9, 10, 11, 12], fruit: [1, 2, 3, 4] },
    plantnet: { names: ['Psidium cattleianum', 'Psidium littorale'], alsoCounts: [] }
  },
  {
    id: 'pata-de-vaca', short: 'Pata-de-vaca', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Pata-de-vaca', en: 'Cow’s foot tree (Pata-de-vaca)' }, sci: 'Bauhinia forficata',
    hint: { pt: 'Folha dividida em duas pontas, como a pegada de uma vaca, e flores brancas de pétalas finas.', en: 'A leaf split into two tips, like a cow’s footprint, and white flowers with thin petals.' },
    fact: { pt: 'As flores abrem à noite, quando os morcegos vêm buscar o néctar.', en: 'Its flowers open at night, when bats come for the nectar.' },
    months: { flower: [10, 11, 12, 1, 2], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'jenipapo', short: 'Jenipapo', copies: 0, rarity: 4, set: 'frutas-nativas',
    name: { pt: 'Jenipapo', en: 'Genipap (Jenipapo)' }, sci: 'Genipa americana',
    hint: { pt: 'Árvore reta de folhas grandes, com frutos marrons e macios do tamanho de um limão.', en: 'A straight tree with big leaves, and soft brown fruits the size of a lemon.' },
    fact: { pt: 'O suco do fruto verde é claro, mas na pele vira uma tinta azul-escura que dura dias.', en: 'The juice of the unripe fruit is clear, but on skin it turns into a dark blue ink that lasts for days.' },
    months: { flower: [10, 11, 12], fruit: [11, 12, 1, 2, 3] }
  },
  {
    id: 'monguba', short: 'Monguba', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Monguba', en: 'Money tree (Monguba)' }, sci: 'Pachira aquatica',
    hint: { pt: 'Folhas abertas como uma mão e flores com um pincel enorme de fios brancos e vermelhos.', en: 'Leaves open like a hand, and flowers like a huge brush of white and red threads.' },
    fact: { pt: 'Nas lojas ela é a pequena "árvore do dinheiro" de tronco trançado. Na rua, vira uma árvore grande.', en: 'In shops it is the little "money tree" with a braided trunk. On the street it grows into a big tree.' },
    months: { flower: [9, 10, 11, 12], fruit: [1, 2, 3, 4, 5] },
    plantnet: { names: [], alsoCounts: ['Pachira glabra'] }
  },
  {
    id: 'cassia-rosa', short: 'Cássia-rosa', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Cássia-rosa', en: 'Pink shower tree (Cássia-rosa)' }, sci: 'Cassia grandis',
    hint: { pt: 'Copa coberta de cachos cor-de-rosa e vagens escuras, compridas e grossas.', en: 'A crown covered in pink bunches, with long, thick, dark pods.' },
    fact: { pt: 'As vagens podem passar de meio metro, e chacoalham quando estão secas.', en: 'Its pods can be more than half a metre long, and they rattle when they are dry.' },
    months: { flower: [8, 9, 10, 11], fruit: [2, 3, 4, 5, 6, 7, 8] }
  },
  {
    id: 'canafistula', short: 'Canafístula', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Canafístula', en: 'Yellow poinciana (Canafístula)' }, sci: 'Peltophorum dubium',
    hint: { pt: 'Árvore grande de folhinhas miúdas, com cachos amarelos em pé no verão.', en: 'A big tree with tiny leaflets, and yellow spikes standing up in summer.' },
    fact: { pt: 'Parece a sibipiruna! Repare na época: a canafístula costuma florescer mais tarde, no verão.', en: 'It looks like the sibipiruna! Check the season: the canafístula usually blooms later, in summer.' },
    months: { flower: [12, 1, 2, 3], fruit: [3, 4, 5, 6] }
  },
  {
    id: 'macauba', short: 'Macaúba', copies: 0, rarity: 4, set: 'palmeiras',
    name: { pt: 'Macaúba', en: 'Macaw palm (Macaúba)' }, sci: 'Acrocomia aculeata',
    hint: { pt: 'Palmeira com anéis de espinhos pretos no tronco e coquinhos redondos amarelo-esverdeados.', en: 'A palm with rings of black thorns on its trunk and round yellow-green fruits.' },
    fact: { pt: 'Araras e papagaios adoram os coquinhos. Eles têm tanto óleo que podem virar combustível.', en: 'Macaws and parrots love its fruit, which has so much oil that it can become fuel.' },
    months: { flower: [10, 11, 12, 1], fruit: [9, 10, 11, 12, 1] }
  },
  {
    id: 'maracuja-doce', short: 'Maracujá-doce', copies: 0, rarity: 3, set: 'frutas-nativas',
    name: { pt: 'Maracujá-doce', en: 'Sweet passion fruit (Maracujá-doce)' }, sci: 'Passiflora alata',
    hint: { pt: 'Maracujá de folha inteira, caule com quatro quinas e flor vermelha com fios listrados de roxo.', en: 'A passion fruit with undivided leaves, a four-sided stem and a red flower with purple-striped threads.' },
    fact: { pt: 'Dá para comer de colher, sem açúcar. Dessa espécie também se faz chá e remédio calmante.', en: 'You can eat it with a spoon, with no sugar. The plant is also used in calming teas and medicines.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [2, 3, 4, 5, 6, 7] }
  },
  {
    id: 'flor-de-maio', short: 'Flor-de-maio', copies: 0, rarity: 3, set: 'moradoras-do-alto',
    name: { pt: 'Flor-de-maio', en: 'Thanksgiving cactus (Flor-de-maio)' }, sci: 'Schlumbergera truncata',
    hint: { pt: 'Caules verdes em gominhos achatados e flores rosa na ponta. Sem espinhos!', en: 'Green stems made of flat pieces, with pink flowers at the tips. No thorns!' },
    fact: { pt: 'É um cacto que vive em árvores da Serra do Mar, e não no deserto.', en: 'It is a cactus that lives on trees in the coastal mountains, not in the desert.' },
    months: { flower: [4, 5, 6], fruit: [] },
    plantnet: { names: ['Zygocactus truncatus'], alsoCounts: ['Schlumbergera × buckleyi'] }
  },
  {
    id: 'chuva-de-ouro', short: 'Chuva-de-ouro', copies: 0, rarity: 3, set: 'moradoras-do-alto',
    name: { pt: 'Orquídea-chuva-de-ouro', en: 'Dancing lady orchid (Chuva-de-ouro)' }, sci: 'Gomesa flexuosa',
    hint: { pt: 'Orquídea com uma nuvem de florzinhas amarelas em hastes finas que balançam.', en: 'An orchid with a cloud of small yellow flowers on thin stems that sway.' },
    fact: { pt: 'Cada flor parece uma bailarina de saia rodada. Com vento, todas dançam.', en: 'Each flower looks like a dancer in a wide skirt. In the wind, they all dance.' },
    months: { flower: [12, 1, 2, 3, 4, 5], fruit: [] },
    plantnet: { names: ['Oncidium flexuosum'], alsoCounts: ['Oncidium varicosum', 'Gomesa varicosa'] }
  },
  {
    id: 'cacto-macarrao', short: 'Cacto-macarrão', copies: 0, rarity: 3, set: 'moradoras-do-alto',
    name: { pt: 'Cacto-macarrão', en: 'Mistletoe cactus (Cacto-macarrão)' }, sci: 'Rhipsalis baccifera',
    hint: { pt: 'Fios verdes e finos pendurados nas árvores, como macarrão, com bolinhas brancas.', en: 'Thin green strings hanging from trees, like spaghetti, with little white berries.' },
    fact: { pt: 'É um cacto raro no mundo: cresce sozinho também na África, fora das Américas.', en: 'It is special among cactuses: it also grows wild in Africa, outside the Americas.' },
    months: { flower: [7, 8, 9, 10], fruit: [9, 10, 11, 12] }
  },
  {
    id: 'ora-pro-nobis', short: 'Ora-pro-nóbis', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Ora-pro-nóbis', en: 'Barbados gooseberry (Ora-pro-nóbis)' }, sci: 'Pereskia aculeata',
    hint: { pt: 'Trepadeira com espinhos, folhas carnudas e flores brancas de miolo amarelo.', en: 'A thorny climber with fleshy leaves and white flowers with a yellow centre.' },
    fact: { pt: 'É um cacto com folhas de verdade! Em Minas Gerais elas vão para a panela e têm muita proteína.', en: 'It is a cactus with real leaves! In Minas Gerais people cook them, and they are rich in protein.' },
    months: { flower: [1, 2, 3, 4, 5], fruit: [5, 6, 7] }
  },
  {
    id: 'tamboril', short: 'Tamboril', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Tamboril', en: 'Earpod tree (Tamboril)' }, sci: 'Enterolobium contortisiliquum',
    hint: { pt: 'Copa enorme e aberta, com vagens pretas enroladas no formato de uma orelha.', en: 'A huge, wide crown, with black pods curled into the shape of an ear.' },
    fact: { pt: 'Por causa da vagem, também é chamado de orelha-de-macaco.', en: 'Because of its pods, people also call it "monkey’s ear".' },
    months: { flower: [9, 10, 11], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'angico', short: 'Angico-branco', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Angico-branco', en: 'White angico (Angico-branco)' }, sci: 'Anadenanthera colubrina',
    hint: { pt: 'Tronco com cones pontudos, folhinhas muito finas e pompons brancos pequenos.', en: 'A trunk with pointed cones, very fine leaflets and small white pom-poms.' },
    fact: { pt: 'A casca é rica em tanino e já foi muito usada para curtir couro.', en: 'Its bark is rich in tannin and was widely used to make leather.' },
    months: { flower: [9, 10, 11, 12, 1], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'acoita-cavalo', short: 'Açoita-cavalo', copies: 0, rarity: 4, set: 'gigantes-da-mata',
    name: { pt: 'Açoita-cavalo', en: 'Açoita-cavalo' }, sci: 'Luehea divaricata',
    hint: { pt: 'Folhas de borda serrilhada, claras por baixo, e flores rosa-arroxeadas.', en: 'Leaves with toothed edges, pale underneath, and pinkish-purple flowers.' },
    fact: { pt: 'O nome quer dizer "bate no cavalo": os galhos finos e flexíveis viravam chicote.', en: 'Its name means "horse whip", because its thin, flexible branches were used as whips.' },
    months: { flower: [12, 1, 2, 3], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'sangra-dagua', short: 'Sangra-d’água', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Sangra-d’água', en: 'Dragon’s blood tree (Sangra-d’água)' }, sci: 'Croton urucurana',
    hint: { pt: 'Folhas em forma de coração que ficam laranja antes de cair, e espigas de florzinhas claras.', en: 'Heart-shaped leaves that turn orange before they fall, and spikes of small pale flowers.' },
    fact: { pt: 'Um corte na casca solta uma seiva vermelha, como sangue.', en: 'A cut in its bark lets out red sap, like blood.' },
    months: { flower: [12, 1, 2, 3, 4, 5, 6], fruit: [2, 3, 4, 5, 6, 7] }
  },
  {
    id: 'chal-chal', short: 'Chal-chal', copies: 0, rarity: 3, set: 'frutas-nativas',
    name: { pt: 'Chal-chal', en: 'Chal-chal' }, sci: 'Allophylus edulis',
    hint: { pt: 'Folhas divididas em três e cachos de bolinhas vermelhas e brilhantes.', en: 'Leaves divided into three, and bunches of shiny red berries.' },
    fact: { pt: 'Os passarinhos disputam as frutinhas, e por isso ela também se chama fruta-de-pombo.', en: 'Birds compete for its berries, so people also call it "pigeon fruit".' },
    months: { flower: [9, 10, 11], fruit: [11, 12, 1] }
  },
  {
    id: 'cereja', short: 'Cereja-do-rio-grande', copies: 0, rarity: 3, set: 'frutas-nativas',
    name: { pt: 'Cereja-do-rio-grande', en: 'Cherry of the Rio Grande' }, sci: 'Eugenia involucrata',
    hint: { pt: 'Tronco liso que descasca, flores brancas e frutinhas compridas, de vermelhas a roxo-escuras.', en: 'Smooth, peeling bark, white flowers and oval fruits from red to dark purple.' },
    fact: { pt: 'Não é parente da cereja do bolo: é prima da pitanga e da jabuticaba.', en: 'It is not related to the cherry on a cake: it is a cousin of the pitanga and the jabuticaba.' },
    months: { flower: [9, 10, 11], fruit: [10, 11, 12] }
  },
  {
    id: 'uvaia', short: 'Uvaia', copies: 0, rarity: 3, set: 'frutas-nativas',
    name: { pt: 'Uvaia', en: 'Uvaia' }, sci: 'Eugenia pyriformis',
    hint: { pt: 'Frutinhas amarelas e macias como veludo, e folhas finas e compridas.', en: 'Yellow fruits as soft as velvet, and thin, long leaves.' },
    fact: { pt: 'O nome vem do tupi e quer dizer "fruta azeda". O suco é cheio de vitamina C.', en: 'Its name comes from Tupi and means "sour fruit". The juice is full of vitamin C.' },
    months: { flower: [8, 9, 10, 11], fruit: [9, 10, 11, 12, 1] }
  },
  {
    id: 'grumixama', short: 'Grumixama', copies: 0, rarity: 3, set: 'frutas-nativas',
    name: { pt: 'Grumixama', en: 'Brazil cherry (Grumixama)' }, sci: 'Eugenia brasiliensis',
    hint: { pt: 'Folhas grandes, grossas e brilhantes, e frutinhas roxo-escuras com uma coroinha verde.', en: 'Big, thick, shiny leaves, and dark purple fruits with a little green crown.' },
    fact: { pt: 'Vem da Mata Atlântica. Da flor ao fruto maduro passa só cerca de um mês.', en: 'It comes from the Atlantic Forest. From flower to ripe fruit takes only about a month.' },
    months: { flower: [9, 10, 11, 12], fruit: [11, 12, 1] }
  },
  {
    id: 'cambuci', short: 'Cambuci', copies: 0, rarity: 4, set: 'frutas-nativas',
    name: { pt: 'Cambuci', en: 'Cambuci' }, sci: 'Campomanesia phaea',
    hint: { pt: 'Fruto verde em forma de disco voador, com uma linha no meio.', en: 'A green fruit shaped like a flying saucer, with a line around the middle.' },
    fact: { pt: 'Era tão comum em São Paulo que deu nome a um bairro da cidade.', en: 'It was once so common in São Paulo that one of the city’s neighbourhoods has its name.' },
    months: { flower: [8, 9, 10, 11], fruit: [1, 2, 3, 4] }
  },
  {
    id: 'cedro', short: 'Cedro', copies: 0, rarity: 4, set: 'gigantes-da-mata',
    name: { pt: 'Cedro', en: 'Brazilian cedar (Cedro)' }, sci: 'Cedrela fissilis',
    hint: { pt: 'Árvore alta de casca com sulcos fundos e frutos secos que abrem como uma flor de madeira.', en: 'A tall tree with deeply grooved bark, and dry fruits that open like a wooden flower.' },
    fact: { pt: 'A madeira é leve e cheirosa. Foi tão cortada que hoje a espécie está ameaçada.', en: 'Its wood is light and scented. So much was cut that the species is now threatened.' },
    months: { flower: [8, 9, 10, 11, 12], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'pau-formiga', short: 'Pau-formiga', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Pau-formiga', en: 'Ant tree (Pau-formiga)' }, sci: 'Triplaris americana',
    hint: { pt: 'Árvore fina e alta, com plumas que vão do vermelho ao rosa nas árvores fêmeas.', en: 'A tall, slim tree, with plumes from red to pink on the female trees.' },
    fact: { pt: 'Os galhos são ocos e servem de casa para formigas bravas, que defendem a árvore.', en: 'Its branches are hollow and house fierce ants, which defend the tree.' },
    months: { flower: [7, 8, 9, 10], fruit: [9, 10, 11] }
  },
  {
    id: 'falso-barbatimao', short: 'Falso-barbatimão', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Falso-barbatimão', en: 'Gold medallion tree (Falso-barbatimão)' }, sci: 'Cassia leptophylla',
    hint: { pt: 'Bolas grandes de flores amarelas na ponta dos galhos, como buquês.', en: 'Big balls of yellow flowers at the ends of the branches, like bouquets.' },
    fact: { pt: 'Em inglês ela se chama "árvore do medalhão de ouro", por causa dos buquês redondos.', en: 'Its round bunches of flowers gave it the name "gold medallion tree".' },
    months: { flower: [11, 12, 1, 2], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'sombreiro', short: 'Sombreiro', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Sombreiro', en: 'Sombreiro' }, sci: 'Clitoria fairchildiana',
    hint: { pt: 'Copa larga e fechada, folhas em grupos de três e cachos de flores lilás.', en: 'A wide, dense crown, leaves in groups of three and hanging lilac flowers.' },
    fact: { pt: 'O nome já diz: é plantada nas ruas porque faz uma sombra enorme.', en: 'Its name comes from shade: it is planted on streets because it gives so much of it.' },
    months: { flower: [1, 2, 3, 4, 5], fruit: [5, 6, 7, 8] }
  },
  {
    id: 'mutambo', short: 'Mutambo', copies: 0, rarity: 4, set: 'gigantes-da-mata',
    name: { pt: 'Mutambo', en: 'West Indian elm (Mutambo)' }, sci: 'Guazuma ulmifolia',
    hint: { pt: 'Frutinhos pretos, duros e cheios de bolinhas, como pequenas amoras de madeira.', en: 'Hard, black, bumpy little fruits, like small wooden blackberries.' },
    fact: { pt: 'Os frutos cheiram a mel e são comida de macacos, cutias e antas.', en: 'Its fruits smell like honey and feed monkeys, agoutis and tapirs.' },
    months: { flower: [9, 10, 11], fruit: [4, 5, 6, 7, 8, 9] }
  },
  // Found in a real forest before they had a card (January 2027)
  {
    id: 'saboeiro', short: 'Saboeiro', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Saboeiro', en: 'Soapberry (Saboeiro)' }, sci: 'Sapindus saponaria',
    hint: { pt: 'Folhas em pares, compridas e pontudas, e cachos de bolinhas cor de mel, quase transparentes.', en: 'Long, pointed leaflets in pairs, and bunches of honey-coloured balls you can almost see through.' },
    fact: { pt: 'A casca da fruta faz espuma na água. Muita gente já lavou roupa com ela!', en: 'The skin of the fruit makes foam in water. People have washed clothes with it!' },
    months: { flower: [3, 4, 5, 6, 7], fruit: [7, 8, 9, 10, 11, 12] }
  },
  {
    id: 'comigo-ninguem-pode', short: 'Comigo-ninguém-pode', copies: 0, rarity: 2, set: 'flores-e-folhagens',
    name: { pt: 'Comigo-ninguém-pode', en: 'Dumb cane (Comigo-ninguém-pode)' }, sci: 'Dieffenbachia seguine',
    hint: { pt: 'Folhas grandes e largas, verdes com manchas claras no meio. Muito comum em vasos e entradas.', en: 'Big, wide leaves, green with pale patches in the middle. Very common in pots and doorways.' },
    fact: { pt: 'O nome é um aviso: a seiva tem cristais minúsculos que queimam a boca. É só para olhar!', en: 'Its name means "nobody can beat me", and it is a warning: tiny crystals in its sap burn the mouth. Look, but don’t touch!' },
    months: { flower: [], fruit: [] },
    plantnet: { names: ['Dieffenbachia picta', 'Dieffenbachia maculata', 'Dieffenbachia amoena'], alsoCounts: [] }
  },
  {
    id: 'ora-pro-nobis-de-arvore', short: 'Ora-pro-nóbis-de-árvore', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Ora-pro-nóbis-de-árvore', en: 'Rose cactus (Ora-pro-nóbis-de-árvore)' }, sci: 'Rhodocactus grandifolius',
    hint: { pt: 'Arvorezinha com tufos de espinhos no tronco e flores cor-de-rosa que parecem rosas.', en: 'A small tree with tufts of thorns on its trunk and pink flowers that look like roses.' },
    fact: { pt: 'Parece uma roseira, mas é um cacto, parente da ora-pro-nóbis que sobe nos muros.', en: 'It looks like a rose bush, but it is a cactus, a cousin of the ora-pro-nóbis that climbs walls.' },
    months: { flower: [10, 11, 12, 1, 2, 3], fruit: [2, 3, 4, 5] },
    plantnet: { names: ['Pereskia grandifolia'], alsoCounts: [] }
  }
];
