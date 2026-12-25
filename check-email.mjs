// The same loop for a different job: a check is any function that returns a list of problems.
const words = (text) => text.trim().split(/\s+/).filter(Boolean).length;

export function checkEmail(email) {
  const problems = [];
  const price = /\$\d/.test(email); // a dollar sign and a number
  const date = /until \d/.test(email); // the word "until" and a number
  if (words(email) > 120) problems.push(`The email has ${words(email)} words. The limit is 120.`); // more than 120 words
  if (price && !date) problems.push("There is a price, but no date."); // a price without a date
  if (/refund/i.test(email)) problems.push("It talks about a refund. Leave that to a person."); // a refund is for a person
  return problems; // empty means the email can go out
}
