import { majorArcana } from "../data/major-arcana";

export function calculatePersonalArcana(value: string, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Informe uma data de nascimento válida.");
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  if (year < 1 || date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error("Informe uma data de nascimento válida.");
  }
  if (date > today) throw new Error("A data de nascimento não pode estar no futuro.");
  let digits = `${day.toString().padStart(2, "0")}${month.toString().padStart(2, "0")}${year.toString().padStart(4, "0")}`.split("").map(Number);
  const steps: string[] = [];
  let number: number;
  do {
    number = digits.reduce((sum, digit) => sum + digit, 0);
    steps.push(`${digits.join(" + ")} = ${number}`);
    digits = String(number).split("").map(Number);
  } while (number > 22);
  const arcana = majorArcana[number === 22 ? 0 : number];
  return { number, name: arcana.name, steps };
}
