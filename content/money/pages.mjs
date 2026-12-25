// お金の数学「Money Math」の設定。ページの型は ../course.mjs
import { course } from "../course.mjs";
import lessons from "./lessons.mjs";

const n = lessons.length;
export default course({
  id: "money", name: "Money Math", short: "Money math", about: "Percentages and interest", age: "11-", date: "2026-12-25", lessons, ogFig: 4,
  meta: "For ages 11 and up, and adults starting again &middot; about 6 minutes", symTitle: "How to read the numbers", symClass: "",
  note: "This lesson explains the math only. The rates and prices are examples, not current offers, and nothing here is financial advice.",
  widgets: {
    compound: ["Watch the two lines pull apart", "Both start with $1,000 at 5% a year. The orange line adds $50 every year. The blue curve also earns interest on interest.", "Years", 40, 1, 10],
    loan: ["Watch the split change", "The loan is $200,000 at 6% for 30 years. Every payment is about $1,199. Move the slider through the years.", "Year of the loan", 30, 1, 1],
    card: ["See what a bigger payment does", "The balance is $3,000 at 20% a year, with no new purchases. Move the slider to change the monthly payment.", "Monthly payment", 300, 55, 60],
  },
  h1: "Money Math: percentages, interest and loans in pictures",
  title: `Money Math: ${n} free lessons on percent, interest and loans`,
  desc: `How percentages, discounts, compound interest, inflation and loans really work, in pictures and plain words. ${n} free lessons for teens and adults.`,
  lead: `Prices, savings and loans all run on a few simple ideas. These ${n} short lessons show how the numbers work, with pictures and arithmetic you can follow by hand.`,
  after: `<h2>Who it is for</h2><p>Anyone from about age 11, and adults who want to feel sure about percentages again. You need only multiplying and dividing. Lessons 1 to 4 are about percentages. Lessons 5 to 10 use them for growth, prices and loans.</p>
<h2>What it is not</h2><p>These lessons explain math, not what to do with your money. The rates and prices are examples, not current offers, and nothing here is financial advice. To see where the number e comes from, read <a href="/calculus/what-is-e/">What is e?</a></p>`,
  home: ["Money math: percent, interest and loans", "Is 50% off plus 20% off really 70% off? Short lessons on the numbers behind prices, savings and loans.", ["how-to-calculate-a-percentage", "why-discounts-do-not-add-up", "how-compound-interest-works", "why-early-loan-payments-are-mostly-interest"]],
  parents: `<h2>Money math lessons</h2><p>The ${n} <a href="/money/">money math lessons</a> cover percentages, discounts, percent change, compound interest, inflation and loans. We suggest them from about age 11. They explain the math and give no financial advice.</p>`,
});
