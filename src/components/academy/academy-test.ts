// Written test of the Academy. Every answer is a dose or a temperature from our published recipes:
// `recipe` is where it stands and `proof` is the exact text there, checked by tests/academy.test.ts.
export type Question = { id: string; text: string; options: readonly string[]; answer: number; recipe: string; recipeName: string; proof: string };

export const QUESTIONS: readonly Question[] = [
  { id: "chocolate-dose", text: "How much Hot Chocolate base goes into an 8 oz cup with 200 ml milk?", options: ["20 g", "35 g", "50 g"], answer: 1, recipe: "hot-chocolate", recipeName: "Hot Chocolate", proof: "35 g Hot Chocolate base and 200 ml milk" },
  { id: "steam", text: "To what temperature do you steam a milk drink with our base?", options: ["60 to 65°C", "75 to 80°C", "90 to 95°C"], answer: 0, recipe: "matcha-cheesecake-latte", recipeName: "Matcha Cheesecake Latte", proof: "Steam until smooth and 60 to 65°C" },
  { id: "tea-water", text: "What water do you whisk pure matcha with?", options: ["Cold, from the fridge", "At 70°C", "Boiling"], answer: 1, recipe: "iced-matcha-no-added-sugar", recipeName: "Iced Matcha, No Added Sugar", proof: "water at 70°C" },
  { id: "matcha-dose", text: "How much pure matcha goes into an iced 12 oz latte?", options: ["4 g", "15 g", "30 g"], answer: 0, recipe: "iced-matcha-no-added-sugar", recipeName: "Iced Matcha, No Added Sugar", proof: "Whisk 4 g pure matcha" },
  { id: "foam-ratio", text: "You make cheese cream foam from 50 g of topping. How much milk do you add?", options: ["100 ml", "250 ml", "500 ml"], answer: 1, recipe: "iced-ube-cheese-cream", recipeName: "Iced Ube Cheese Cream", proof: "50 g Topping Classic Cheese Cream with 250 ml" },
  { id: "foam-milk", text: "Which milk do you whip cheese cream foam with?", options: ["Room temperature", "Warm, about 40°C", "Very chilled"], answer: 2, recipe: "iced-ube-cheese-cream", recipeName: "Iced Ube Cheese Cream", proof: "very chilled milk" },
  { id: "chai-dose", text: "How much Karak Ginger base goes with 150 ml milk?", options: ["10 g", "25 g", "40 g"], answer: 1, recipe: "karak-ginger-chai-latte", recipeName: "Karak Ginger Chai Latte", proof: "25 g Chai Latte Karak Ginger base and 150 ml milk" },
  { id: "headroom", text: "How much space do you leave at the top of an 8 oz hot chai?", options: ["None, fill to the edge", "10 ml", "50 ml"], answer: 1, recipe: "karak-ginger-chai-latte", recipeName: "Karak Ginger Chai Latte", proof: "leaving 10 ml headroom" },
  { id: "ice", text: "How much ice goes into a 12 oz iced hojicha latte?", options: ["30 g", "80 g", "200 g"], answer: 1, recipe: "iced-hojicha-latte", recipeName: "Iced Hojicha Latte", proof: "80 g ice" },
  { id: "lemonade", text: "How much sparkling water dissolves 15 g of Sweet and Sour Mix?", options: ["50 ml", "150 ml", "300 ml"], answer: 1, recipe: "sour-lemonade-any-puree", recipeName: "Sour Lemonade", proof: "15 g Sweet and Sour Mix in 150 ml sparkling water" },
];

export const PASS_SCORE = 8;

export type Answers = Readonly<Record<string, number>>;

export function gradeTest(answers: Answers) {
  const mistakes = QUESTIONS.filter((question) => answers[question.id] !== question.answer);
  const score = QUESTIONS.length - mistakes.length;
  return { score, passed: score >= PASS_SCORE, mistakes };
}
