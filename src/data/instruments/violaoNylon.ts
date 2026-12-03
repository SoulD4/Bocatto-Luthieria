import type { ChoiceField, InstrumentDefinition, Option } from "./types";
import { violaoAco } from "./violao";

const nylon = structuredClone(violaoAco) as InstrumentDefinition;
nylon.id = "violao-nylon";
nylon.family = "violao-nylon";
nylon.name = { pt: "Violão de Nylon", en: "Nylon-string guitar" };
nylon.strings = "nylon";
nylon.models = [
  {
    id: "classic-t",
    name: "Bocatto Classic T",
    scale: "650 mm",
    image: "/refs/modelos/classic-t-blueprint.webp",
    description: {
      pt: "Violão clássico de nylon Bocatto.",
      en: "Bocatto classical nylon-string guitar.",
    },
    characteristics: [{ pt: "Cordas de nylon", en: "Nylon strings" }],
  },
  {
    id: "classic-concert",
    name: "Bocatto Classic Concert",
    scale: "628 mm",
    image: "/refs/modelos/classic-concert-blueprint.webp",
    description: {
      pt: "Violão clássico de nylon Bocatto.",
      en: "Bocatto classical nylon-string guitar.",
    },
    characteristics: [{ pt: "Cordas de nylon", en: "Nylon strings" }],
  },
];

const fields = nylon.steps.flatMap((step) => step.fields);
const choice = (id: string): ChoiceField => {
  const field = fields.find((candidate) => candidate.id === id);
  if (!field || field.kind !== "choice") {
    throw new Error(`Expected choice field "${id}" in nylon configurator`);
  }
  return field;
};
const option = (id: string, label: string, image?: string): Option => ({
  id,
  label: { pt: label, en: label },
  ...(image ? { image } : {}),
});
const set = (id: string, options: Option[], required = true) => {
  const field = choice(id);
  field.options = options;
  field.required = required;
};

set("tampo", [
  option("abeto-alemao", "Abeto Alemão", "/refs/tampo/abeto-alemao.webp"),
  option("red-cedar", "Red Cedar", "/refs/tampo/red-cedar.webp"),
  option("kiri", "Kiri Japonês", "/refs/tampo/kiri.webp"),
]);
set("fundoLateral", [
  option("pau-ferro", "Pau Ferro", "/refs/fundo/pau-ferro.webp"),
  option("jacaranda", "Jacarandá", "/refs/fundo/jacaranda.webp"),
  option("mogno", "Mogno", "/refs/fundo/mogno.webp"),
  option("maple", "Maple", "/refs/fundo/maple.webp"),
  option("imbuia", "Imbuia", "/refs/fundo/imbuia.webp"),
]);
set("filetes", [
  option("jacaranda", "Jacarandá", "/refs/filetes/jacaranda.webp"),
  option("maple", "Maple", "/refs/filetes/maple.webp"),
  option("imbuia", "Imbuia", "/refs/filetes/imbuia.webp"),
  option("ornamento-tampo", "Ornamento de Tampo", "/refs/filetes/ornamento-tampo.webp"),
]);
set("marcacao", [
  option("dots-6mm", "Dot 6 mm", "/refs/marcacao/dots-6mm.webp"),
  option("marcacao-superior-2mm", "Marcação Superior 2 mm", "/refs/marcacao/superior-2mm.webp"),
  option("sem-marcacao", "Sem Marcação", "/refs/marcacao/sem-marcacao.webp"),
]);
set("cutaway", [
  option("sem-cutaway", "Sem Cutaway", "/refs/cutaway/sem-cutaway.webp"),
  option("falso-cutaway", "Falso Cutaway", "/refs/cutaway/falso-cutaway.webp"),
]);
set("headstock", [
  option("modelo-1", "Modelo 1", "/refs/headstock/nylon-modelo-1.webp"),
  option("modelo-2", "Modelo 2", "/refs/headstock/nylon-modelo-2.webp"),
]);
set("tarraxas", [
  option("ratio-18", "Ratio 18:1", "/refs/tarraxas/nylon-ratio-18.webp"),
  option("ratio-18-rolamento", "Ratio 18:1 com rolamento", "/refs/tarraxas/nylon-ratio-18-bearing.webp"),
  option("fornecer", "Fornecer Tarraxa", "/refs/tarraxas/nylon-fornecer.webp"),
]);
set(
  "tarraxasAcabamento",
  [
    { id: "cromo", label: { pt: "Cromo", en: "Chrome" }, swatch: "#c0c0c0" },
    { id: "black", label: { pt: "Black", en: "Black" }, swatch: "#222222" },
    { id: "gold", label: { pt: "Gold", en: "Gold" }, swatch: "#c9a227" },
  ],
  false,
);
choice("tarraxasAcabamento").visibleWhen = {
  fieldId: "tarraxas",
  equals: ["ratio-18", "ratio-18-rolamento"],
};
set("nutRastilho", [
  option("nature-bone", "Osso", "/refs/nutRastilho/nature-bone.webp"),
  option("sintetico", "Sintético", "/refs/nutRastilho/sintetico.webp"),
]);
set("trastes", [
  option("sanko-gotoh-liga", "Sanko Gotoh – Liga", "/refs/trastes/sanko-gotoh-liga.webp"),
  option("dhp-liga", "DHP – Liga", "/refs/trastes/dhp-liga.webp"),
]);
set("trastesTamanho", [option("medio", "Médio"), option("medio-jumbo", "Médio Jumbo")], false);
set("acabamento", [
  option("fosco", "Fosco", "/refs/acabamento/fosco.webp"),
  option("semi-brilho", "Semi Brilho", "/refs/acabamento/semi-brilho.webp"),
]);
set(
  "tipoAcabamento",
  [option("nitrocelulose", "Nitrocelulose"), option("pu", "PU")],
  false,
);

for (const id of [
  "braco",
  "escala",
  "cavalete",
  "roseta",
  "filetes",
  "marcacao",
  "cutaway",
  "headstock",
  "tarraxas",
  "nutRastilho",
  "trastes",
  "armRest",
  "acabamento",
]) {
  choice(id).required = true;
}

choice("tensor").options = choice("tensor").options.filter((item) => item.id !== "vintage");
nylon.steps = nylon.steps.filter((step) => step.id !== "escudo");
nylon.steps.find((step) => step.id === "nutRastilho")?.fields.push({
  kind: "choice",
  id: "medidaNut",
  label: { pt: "Medida do nut", en: "Nut width" },
  allowOther: true,
  required: false,
  options: [option("50-mm", "50 mm"), option("48-mm", "48 mm"), option("52-mm", "52 mm")],
});

export const violaoNylon = nylon;

const findChoice = (definition: InstrumentDefinition, id: string): ChoiceField => {
  const field = definition.steps.flatMap((step) => step.fields).find((item) => item.id === id);
  if (!field || field.kind !== "choice") {
    throw new Error(`Expected choice field "${id}" in ${definition.id}`);
  }
  return field;
};

const findStep = (definition: InstrumentDefinition, id: string) => {
  const step = definition.steps.find((item) => item.id === id);
  if (!step) throw new Error(`Expected step "${id}" in ${definition.id}`);
  return step;
};

const localizedOption = (id: string, pt: string, en: string, image?: string): Option => ({
  id,
  label: { pt, en },
  ...(image ? { image } : {}),
});

/** Nylon Flat has its own ordered option flow, reusing matching Nylon and steel choices. */
const nylonFlat = structuredClone(nylon);
nylonFlat.id = "violao-nylon-flat";
nylonFlat.family = "violao-nylon-flat";
nylonFlat.name = { pt: "Violão Flat", en: "Flat Guitar" };
nylonFlat.models = [
  {
    id: "flat-solid",
    name: "Bocatto Flat Sólid",
    scale: "Não informada",
    image: "/refs/modelos/classic-t-blueprint.webp",
    description: {
      pt: "Modelo único do configurador de Violão Flat.",
      en: "The single model in the Flat Guitar configurator.",
    },
    characteristics: [{ pt: "Cordas de nylon", en: "Nylon strings" }],
  },
];

nylonFlat.steps = nylonFlat.steps.filter(
  (step) => !["roseta", "cutaway", "armRest"].includes(step.id),
);

const bodyStep = findStep(nylonFlat, "fundoLateral");
bodyStep.id = "corpo";
bodyStep.title = { pt: "Corpo", en: "Body" };
bodyStep.intro = {
  pt: "Escolha a madeira do corpo do seu Violão Flat.",
  en: "Choose the body wood for your Flat Guitar.",
};
const bodyField = findChoice(nylonFlat, "fundoLateral");
bodyField.id = "corpo";
bodyField.label = { pt: "Madeira do corpo", en: "Body wood" };
bodyField.options = [
  localizedOption("marupa", "Marupá", "Marupá"),
  localizedOption("cedro-rosa", "Cedro Rosa", "Pink Cedar"),
  localizedOption("mogno", "Mogno", "Mahogany", "/refs/fundo/mogno.webp"),
  localizedOption("caxeta", "Caxeta", "Caxeta"),
  localizedOption("freijo", "Freijó", "Freijó"),
];

findChoice(nylonFlat, "tampo").options = [
  localizedOption("abeto", "Abeto", "Spruce", "/refs/tampo/abeto-alemao.webp"),
  localizedOption("red-cedar", "Red Cedar", "Red Cedar", "/refs/tampo/red-cedar.webp"),
  localizedOption("mogno", "Mogno", "Mahogany", "/refs/tampo/mogno.webp"),
  localizedOption("caxeta", "Caxeta", "Caxeta"),
  localizedOption("cedro-rosa", "Cedro Rosa", "Pink Cedar"),
  localizedOption("freijo", "Freijó", "Freijó"),
];

findChoice(nylonFlat, "filetes").options = [
  localizedOption("madre-perola", "Madrepérola", "Mother of Pearl", "/refs/filetes/madre-perola.webp"),
  localizedOption("tortoise", "Tortoise", "Tortoise", "/refs/filetes/tortoise.webp"),
  localizedOption("abalone", "Abalone", "Abalone", "/refs/filetes/abalone.webp"),
];

const steelMarkerStep = structuredClone(findStep(violaoAco, "marcacao"));
const markerIndex = nylonFlat.steps.findIndex((step) => step.id === "marcacao");
nylonFlat.steps[markerIndex] = steelMarkerStep;

const shieldStep = structuredClone(findStep(violaoAco, "escudo"));
findChoice({ ...nylonFlat, steps: [shieldStep] }, "escudo").options = [
  localizedOption("com-escudo", "Com escudo", "With pickguard", "/refs/escudo/gota-preto.webp"),
  localizedOption("sem-escudo", "Sem escudo", "Without pickguard", "/refs/escudo/sem-escudo.webp"),
];
nylonFlat.steps.splice(markerIndex + 1, 0, shieldStep);

findChoice(nylonFlat, "headstock").options.push(
  localizedOption("padrao-guitarra", "Padrão de Guitarra", "Standard Guitar", "/refs/headstock/modelo-1.webp"),
);

findChoice(nylonFlat, "captacao").options = [
  localizedOption("fornecida-cliente", "Fornecida pelo cliente", "Provided by the customer"),
  localizedOption("a-combinar", "A combinar", "To be agreed"),
];

export const violaoNylonFlat = nylonFlat;
