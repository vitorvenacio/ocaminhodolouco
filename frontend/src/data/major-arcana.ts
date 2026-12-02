import arcanaTexts from "./arcana-texts.json";

type ArcanaArticle = { subtitle: string; sections: { title: string; text: string }[] };
const articles: Partial<Record<number, ArcanaArticle>> = arcanaTexts;

export const majorArcana = [
  {
    "number": 0,
    "numeral": "0",
    "name": "O Louco",
    "description": "Representa a liberdade, a espontaneidade e a coragem de iniciar uma jornada rumo ao desconhecido."
  },
  {
    "number": 1,
    "numeral": "I",
    "name": "O Mago",
    "description": "Representa o poder de manifestação, a criatividade e a capacidade de transformar intenção em realidade."
  },
  {
    "number": 2,
    "numeral": "II",
    "name": "A Sacerdotisa",
    "description": "Representa a intuição, os mistérios, o conhecimento oculto e a sabedoria interior."
  },
  {
    "number": 3,
    "numeral": "III",
    "name": "A Imperatriz",
    "description": "Representa a fertilidade, a abundância, a criatividade e a capacidade de nutrir a vida."
  },
  {
    "number": 4,
    "numeral": "IV",
    "name": "O Imperador",
    "description": "Representa a autoridade, a estrutura, a estabilidade e o domínio sobre o mundo material."
  },
  {
    "number": 5,
    "numeral": "V",
    "name": "O Hierofante",
    "description": "Representa a tradição, os ensinamentos espirituais, a fé e a transmissão do conhecimento."
  },
  {
    "number": 6,
    "numeral": "VI",
    "name": "Os Enamorados",
    "description": "Representa o amor, as escolhas, a união e o alinhamento entre desejos e valores."
  },
  {
    "number": 7,
    "numeral": "VII",
    "name": "O Carro",
    "description": "Representa a determinação, o movimento, a conquista e a capacidade de direcionar a própria vida."
  },
  {
    "number": 8,
    "numeral": "VIII",
    "name": "A Força",
    "description": "Representa a coragem, o autocontrole e a integração consciente dos instintos."
  },
  {
    "number": 9,
    "numeral": "IX",
    "name": "O Eremita",
    "description": "Representa a introspecção, a solitude, a busca pela verdade e a iluminação interior."
  },
  {
    "number": 10,
    "numeral": "X",
    "name": "A Roda da Fortuna",
    "description": "Representa os ciclos da vida, as mudanças, o destino e a impermanência."
  },
  {
    "number": 11,
    "numeral": "XI",
    "name": "A Justiça",
    "description": "Representa o equilíbrio, a responsabilidade, a verdade e as consequências das próprias escolhas."
  },
  {
    "number": 12,
    "numeral": "XII",
    "name": "O Enforcado",
    "description": "Representa a entrega, a suspensão, o desapego e a transformação da perspectiva."
  },
  {
    "number": 13,
    "numeral": "XIII",
    "name": "A Morte",
    "description": "Representa o encerramento de ciclos, a transformação profunda e o renascimento."
  },
  {
    "number": 14,
    "numeral": "XIV",
    "name": "A Temperança",
    "description": "Representa a harmonia, a moderação, a cura e a integração dos opostos."
  },
  {
    "number": 15,
    "numeral": "XV",
    "name": "O Diabo",
    "description": "Representa os desejos, os apegos, a sombra e as limitações que aprisionam a consciência."
  },
  {
    "number": 16,
    "numeral": "XVI",
    "name": "A Torre",
    "description": "Representa a ruptura de estruturas, a queda das ilusões e a libertação por meio da transformação."
  },
  {
    "number": 17,
    "numeral": "XVII",
    "name": "A Estrela",
    "description": "Representa a esperança, a inspiração, a autenticidade e a renovação espiritual."
  },
  {
    "number": 18,
    "numeral": "XVIII",
    "name": "A Lua",
    "description": "Representa o inconsciente, os medos, os sonhos, as ilusões e os mistérios da psique."
  },
  {
    "number": 19,
    "numeral": "XIX",
    "name": "O Sol",
    "description": "Representa a vitalidade, a alegria, a clareza e a expressão plena do ser."
  },
  {
    "number": 20,
    "numeral": "XX",
    "name": "O Julgamento",
    "description": "Representa o despertar da consciência, o chamado interior e a renovação da existência."
  },
  {
    "number": 21,
    "numeral": "XXI",
    "name": "O Mundo",
    "description": "Representa a realização, a totalidade, a integração e a conclusão de uma jornada."
  }
].map(arcana => ({ ...arcana, article: articles[arcana.number] }));

