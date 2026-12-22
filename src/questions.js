export const vowelQuestions=[
 {emoji:'🏝️',word:'ILHA',letter:'I',options:['I','U','A','E']},
 {emoji:'🍇',word:'UVA',letter:'U',options:['I','U','O','A']},
 {emoji:'🥚',word:'OVO',letter:'O',options:['U','O','A','E']},
 {emoji:'✈️',word:'AVIÃO',letter:'A',options:['O','A','E','I']},
 {emoji:'🐘',word:'ELEFANTE',letter:'E',options:['A','E','I','U']},
 {emoji:'🧲',word:'ÍMAN',letter:'I',options:['I','U','E','O']},
 {emoji:'💅',word:'UNHA',letter:'U',options:['U','O','A','I']},
 {emoji:'👁️',word:'OLHO',letter:'O',options:['I','O','E','U']},
 {emoji:'🐝',word:'ABELHA',letter:'A',options:['A','E','U','O']}
].map(q=>({...q,type:'vowel'}));
export const syllableQuestions=[
 {emoji:'🗺️',word:'MAPA',letter:'MA',options:['MA','PA','MI','MO']},
 {art:'table',word:'MESA',letter:'ME',options:['ME','MA','PE','MI']},
 {emoji:'🌽',word:'MILHO',letter:'MI',options:['MO','PI','MI','MU']},
 {emoji:'🐒',word:'MACACO',letter:'MA',options:['PA','ME','MA','MO']},
 {emoji:'🐴',word:'MULA',letter:'MU',options:['MI','MU','PU','MA']},
 {emoji:'🦆',word:'PATO',letter:'PA',options:['PA','MA','PE','PO']},
 {emoji:'🦶',word:'PÉ',letter:'PE',options:['PI','PE','ME','PU']},
 {art:'cask',word:'PIPA',letter:'PI',options:['PA','PO','PI','MI']},
 {emoji:'🐙',word:'POLVO',letter:'PO',options:['PU','MO','PO','PE']},
 {emoji:'🍮',word:'PUDIM',letter:'PU',options:['PI','MU','PA','PU']}
].map(q=>({...q,type:'syllable'}));
export const wordQuestions=[
 {emoji:'🗺️',word:'MAPA',letter:'MAPA',options:['MAPA','PATO','PIPA','MALA']},
 {emoji:'🦆',word:'PATO',letter:'PATO',options:['PIPA','PATO','MAPA','PUDIM']},
 {emoji:'🪁',word:'PIPA',letter:'PIPA',options:['MAPA','MOTO','PIPA','PATO']},
 {emoji:'🍮',word:'PUDIM',letter:'PUDIM',options:['PATO','PUDIM','MAPA','PIPA']}
].map(q=>({...q,type:'word'}));
export const questions=[...vowelQuestions,...syllableQuestions,...wordQuestions];
