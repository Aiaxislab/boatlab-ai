// 微分積分「Calculus from Scratch」の設定。ページの型は ../course.mjs
import { course } from "../course.mjs";
import lessons from "./lessons.mjs";

const n = lessons.length;
export default course({
  id: "calculus", name: "Calculus from Scratch", short: "Calculus", about: "Calculus", age: "15-", date: "2026-12-25", lessons, shelf: "calculus", ogFig: 2,
  meta: "For adults starting again and high school students &middot; about 7 minutes", symTitle: "How to read the symbols", symClass: " sym",
  widgets: {
    secant: ["Watch the average turn into the derivative", "The curve is y = x². The orange line joins the red point at x = 1 to a second point. Move the slider to bring the second point closer.", "Distance between the points", 100],
    riemann: ["Watch the strips close in on the total", "A car speeds up and slows down again within 6 seconds. The exact distance is 36 m. Move the slider to use more strips.", "Number of strips", 60],
  },
  h1: "Calculus from Scratch: the ideas, in pictures",
  title: `Calculus from Scratch: ${n} free lessons in pictures`,
  desc: `Relearn calculus in pictures and plain words: derivatives, integrals, why x² becomes 2x, and what e is. ${n} free lessons for adults and high schoolers.`,
  lead: `Did calculus go by in a blur of rules? Start again with the ideas. These ${n} short lessons show why each rule is true, with a picture, plain words and numbers you can follow.`,
  after: `<h2>Who it is for</h2><p>Adults who want to understand what they once memorized, and high school students who want to know why. You need basic arithmetic and a little algebra, such as knowing that x² means x times x. Every new symbol is explained in words.</p>
<h2>What it does not do</h2><p>This is a first look at a few big ideas. It does not cover every rule or replace a course, and it has no long problem sets. For more puzzles to solve by drawing, see <a href="/math/">Juku-Style Math</a>. For interest, loans and percentages, see <a href="/money/">Money Math</a>.</p>`,
  home: ["Calculus, for anyone starting again", "For grown-ups and high school students: the ideas behind the rules, one picture at a time. No memorizing.", ["what-is-calculus", "why-x-squared-becomes-2x", "what-is-a-second-derivative", "what-is-e"]],
  parents: `<h2>Calculus lessons</h2><p>The ${n} <a href="/calculus/">calculus lessons</a> are written for adults who are learning again and for high school students. They explain derivatives, integrals and the number e with pictures.</p>`,
});
