const vowelQuestions = [
 {emoji:'✈️',word:'AVIÃO',letter:'A',options:['A','E','I','O']},
 {emoji:'🐘',word:'ELEFANTE',letter:'E',options:['A','E','I','U']},
 {emoji:'🏝️',word:'ILHA',letter:'I',options:['I','U','A','E']},
 {emoji:'🥚',word:'OVO',letter:'O',options:['U','O','A','E']},
 {emoji:'🍇',word:'UVA',letter:'U',options:['I','U','O','A']}
].map(q=>({...q,type:'vowel'}));

const syllableQuestions = [
 {emoji:'🗺️',word:'MAPA',letter:'MA',options:['MA','PA','MI','MO']},
 {emoji:'🍯',word:'MEL',letter:'ME',options:['ME','MA','PE','MI']},
 {emoji:'🌽',word:'MILHO',letter:'MI',options:['MO','PI','MI','MU']},
 {emoji:'🛵',word:'MOTO',letter:'MO',options:['MA','MO','PO','MU']},
 {emoji:'🐴',word:'MULA',letter:'MU',options:['MI','MU','PU','MA']},
 {emoji:'🦆',word:'PATO',letter:'PA',options:['PA','MA','PE','PO']},
 {emoji:'🦶',word:'PÉ',letter:'PE',options:['PI','PE','ME','PU']},
 {emoji:'🪁',word:'PIPA',letter:'PI',options:['PA','PO','PI','MI']},
 {emoji:'🐙',word:'POLVO',letter:'PO',options:['PU','MO','PO','PE']},
 {emoji:'🍮',word:'PUDIM',letter:'PU',options:['PI','MU','PA','PU']},
 {emoji:'🎲',word:'DADO',letter:'DA',options:['DA','DE','DI','DO']},
 {emoji:'👆',word:'DEDO',letter:'DE',options:['DA','DE','DI','DU']},
 {emoji:'🦕',word:'DINOSSAURO',letter:'DI',options:['DO','DI','DA','DU']},
 {emoji:'🍬',word:'DOCE',letter:'DO',options:['DU','DA','DO','DE']},
 {emoji:'🚿',word:'DUCHE',letter:'DU',options:['DI','DU','DO','DA']},
 {emoji:'🧚',word:'FADA',letter:'FA',options:['FA','FE','FI','FO']},
 {emoji:'🏬',word:'FEIRA',letter:'FE',options:['FA','FE','FI','FU']},
 {emoji:'🍈',word:'FIGO',letter:'FI',options:['FO','FI','FA','FE']},
 {emoji:'🔥',word:'FOGO',letter:'FO',options:['FI','FO','FA','FU']},
 {emoji:'🌫️',word:'FUMAÇA',letter:'FU',options:['FA','FE','FO','FU']}
].map(q=>({...q,type:'syllable'}));

const wordQuestions = [
 {emoji:'🗺️',word:'MAPA',letter:'MAPA',options:['MAPA','PATO','PIPA','MALA']},
 {emoji:'🦆',word:'PATO',letter:'PATO',options:['PIPA','PATO','MAPA','DADO']},
 {emoji:'🪁',word:'PIPA',letter:'PIPA',options:['MAPA','MOTO','PIPA','PATO']},
 {emoji:'🎲',word:'DADO',letter:'DADO',options:['PATO','DADO','FADA','MALA']},
 {emoji:'🧚',word:'FADA',letter:'FADA',options:['FADA','MAPA','PIPA','DADO']},
 {emoji:'🧳',word:'MALA',letter:'MALA',options:['MALA','PATO','FADA','MAPA']},
 {emoji:'🍯',word:'MEL',letter:'MEL',options:['MEL','DADO','PIPA','MALA']},
 {emoji:'🛵',word:'MOTO',letter:'MOTO',options:['PATO','MOTO','MAPA','FADA']}
].map(q=>({...q,type:'word'}));

export { vowelQuestions, syllableQuestions, wordQuestions };
