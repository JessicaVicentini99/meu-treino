// Seus treinos. Para mudar um exercício, edite aqui.
// n = nome, s = nº de séries, r = repetições (alvo), i = intervalo em segundos
// v = vídeo de demonstração no YouTube (canal Ricardo Cipolli)
// u: 's' = repetição em segundos (ex: prancha) | nw: true = sem peso
window.TREINOS = [
  {
    id: 't1', nome: 'Treino 1', sub: 'Coxa completa',
    ex: [
      { n: 'Cadeira abdutora', s: 3, r: '10-12', i: 60, v: 'nabhYLtz8Gg' },
      { n: 'Cadeira extensora', s: 4, r: '12', i: 90, v: 'PzIfB9MiiX8' },
      { n: 'Leg press 45', s: 4, r: '12', i: 90, v: 'jeAN2C3Mqdw' },
      { n: 'Afundo', s: 3, r: '10 cada perna', i: 60, v: 'rltJymhFtHg' },
      { n: 'Cadeira flexora', s: 4, r: '10-12', i: 60, v: 'T46yKiz8laY' },
      { n: 'Stiff', s: 3, r: '8-10', i: 90, v: 'raMtPJQ5f9A' },
      { n: 'Mesa flexora', s: 3, r: '10-12', i: 60, v: 'IXg1PQ_5gmw' },
    ],
  },
  {
    id: 't2', nome: 'Treino 2', sub: 'Dorsal / Bíceps',
    ex: [
      { n: 'Puxada pronada', s: 3, r: '10-12', i: 60, v: '_2MfZAj98tk' },
      { n: 'Puxada supinada', s: 3, r: '10-12', i: 60, v: 'b5RkrNs_EGM' },
      { n: 'Remada pronada máquina', s: 3, r: '10-12', i: 60, v: 'r4EmE8I74BQ' },
      { n: 'Remada neutra polia baixa', s: 3, r: '10-12', i: 60, v: '7lc8Ow4vIwA' },
      { n: 'Rosca direta halter', s: 3, r: '10-12', i: 60, v: 'MfsDC0ymFm8' },
      { n: 'Rosca martelo', s: 3, r: '10-12', i: 60, v: '0rRpv6o140o' },
    ],
  },
  {
    id: 't3', nome: 'Treino 3', sub: 'Ombro e Tríceps',
    ex: [
      { n: 'Desenvolvimento halter', s: 4, r: '12-12-10-8', i: 90, v: '5I7ogOjvdnc' },
      { n: 'Elevação lateral', s: 4, r: '8-10', i: 60, v: 'ot9nwSC1JnA' },
      { n: 'Elevação lateral no cabo', s: 3, r: '8-10', i: 60, v: 'dgpts8LHOLc' },
      { n: 'Elevação frontal neutra', s: 3, r: '10-12', i: 60, v: 'GqZRmCow0rw' },
      { n: 'Remada alta', s: 3, r: '10-12', i: 60, v: 'rs56tSeqOiA' },
      { n: 'Crucifixo invertido máquina', s: 3, r: '10-12', i: 60, v: 'wUT3hmnzq3c' },
      { n: 'Tríceps francês', s: 3, r: '10-12', i: 60, v: 'XMkUtMtcOh0' },
      { n: 'Tríceps pulley barra W', s: 3, r: '10-12', i: 60, v: 'M88Bt4MMpkI' },
      { n: 'Tríceps testa no cabo', s: 3, r: '10-12', i: 60, v: 'PfK51UcnHW0' },
    ],
  },
  {
    id: 't4', nome: 'Treino 4', sub: 'Quadríceps e Glúteo',
    ex: [
      { n: 'Cadeira abdutora', s: 3, r: '15', i: 60, v: 'nabhYLtz8Gg' },
      { n: 'Cadeira abdutora inclinada', s: 3, r: '15', i: 60, v: 'CblCvLRAPB8' },
      { n: 'Elevação pélvica', s: 3, r: '10-12', i: 90, v: 'cOvGedlKlD4' },
      { n: 'Sumô com halter', s: 3, r: '10-12', i: 90, v: 'Jo1DFefVdrg' },
      { n: 'Cadeira extensora', s: 5, r: '10-12', i: 60, v: 'PzIfB9MiiX8' },
      { n: 'Leg press 45', s: 4, r: '12', i: 90, v: 'jeAN2C3Mqdw' },
      { n: 'Agachamento no smith', s: 3, r: '10-12', i: 60, v: '1oipoiTpbJA' },
    ],
  },
  {
    id: 'abd', nome: 'Abdômen', sub: '+ Panturrilha',
    ex: [
      { n: 'Abdominal tradicional', s: 4, r: '10-12', i: 60, nw: true, v: 'vRDR_MmFHcI' },
      { n: 'Prancha', s: 4, r: '30', u: 's', i: 60, nw: true, v: 'uxPlAbWFUDs' },
      { n: 'Flexão de quadril', s: 3, r: '10-12', i: 60, nw: true, v: 'MC5hF4JDLm4' },
      { n: 'Panturrilha burrinho', s: 3, r: '10-12', i: 60 },
    ],
  },
  {
    id: 'mob', nome: 'Mobilidade', sub: 'e alongamento',
    ex: [
      { n: 'Mobilidade inferior (quadril/tornozelo)', s: 2, r: '15 cada lado', i: 0, nw: true },
    ],
  },
];
