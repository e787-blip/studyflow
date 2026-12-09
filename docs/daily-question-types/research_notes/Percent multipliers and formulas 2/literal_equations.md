# Rearranging formulas (literal equations) for ages 11-18

## Exact wording of HSA.CED.A.4 and related grade 6-8 standards

### Takeaway
HSA.CED.A.4 asks students to rearrange a formula "using the same reasoning as in solving equations". That gives a direct reason to put the formula next to a number equation the learner can already solve. In grades 6-7 the formula work is evaluating a formula at given values (6.EE.A.2c) and solving px + q = r (7.EE.B.4a). That is the "use it on a story with numbers" half of the card.

### Cited Findings
- HSA.CED.A.4: "Rearrange formulas to highlight a quantity of interest, using the same reasoning as in solving equations. For example, rearrange Ohm's law V = IR to highlight resistance R." ([CCSS HSA-CED](https://www.thecorestandards.org/Math/Content/HSA/CED/)). Read through a fetch tool that returned it in two quoted segments; together they give this full text.
- 6.EE.A.2: "Write, read, and evaluate expressions in which letters stand for numbers." 6.EE.A.2c: "Evaluate expressions at specific values of their variables. Include expressions that arise from formulas used in real-world problems. Perform arithmetic operations, including those involving whole-number exponents, in the conventional order when there are no parentheses to specify a particular order (Order of Operations). For example, use the formulas V = s3 and A = 6 s2 to find the volume and surface area of a cube with sides of length s = 1/2." ([CCSS 6.EE](https://www.thecorestandards.org/Math/Content/6/EE/)). The site shows the exponents as plain s3 and s2; the fetch returned the text in segments.
- 7.EE.B.4: "Use variables to represent quantities in a real-world or mathematical problem, and construct simple equations and inequalities to solve problems by reasoning about the quantities." 7.EE.B.4a, quoted parts only: equations "of the form px + q = r and p(x + q) = r"; "Solve equations of these forms fluently"; "Compare an algebraic solution to an arithmetic solution, identifying the sequence of the operations used in each approach." ([CCSS 7.EE](https://www.thecorestandards.org/Math/Content/7/EE/)). These came back as fragments. Check the full 4a sentence on the page before quoting it whole.

### Inferences
- A card that has the learner build w = (P - 2l) / 2 and then put in numbers covers HSA.CED.A.4 (rearranging) and 6.EE.A.2c (evaluating a formula from the real world).
- 7.EE.B.4a's "sequence of the operations" fits a tile order that undoes the operations in reverse.

### Gaps
- The site sits behind a bot check, so a direct curl was blocked. I did not get around it. The text above is from WebFetch. I did not check 8.EE or A-SSE for other formula wording.

## Studies: how students solve literal equations, their difficulties, and what helps

### Takeaway
There is little direct research on formula rearrangement for ages 11-18. The clearest evidence is that the same equation is harder with letters than with numbers. In Susac et al. (2014), ages 13-17, the gap closed only at 16-17, and younger students coped by putting numbers in. The method-comparison research (Rittle-Johnson & Star) studied number equations in grade 7, not literal equations. Using it for formulas is an inference.

### Cited Findings
- **Susac, Bubic, Vrbanc & Planinic (2014), *Frontiers in Human Neuroscience*.** 311 students analysed (331 recruited), ages 13-17, grades 7-8 and secondary years 1-2. They solved simple equations where the other terms were letters or numbers. The paper reports that "younger participants are less accurate and slower in solving equations with letters (symbols) than those with numbers". It says "This difference disappeared for older participants (16–17 years)". Younger students "mostly used concrete strategies such as inserting numbers", and older ones used "more abstract, rule-based strategies". The a/x = b form was hardest, and the paper links that to needing two operations. ([PMC4151197](https://pmc.ncbi.nlm.nih.gov/articles/PMC4151197/)). Read through a fetch summary of the full article.
- **Sachar et al. (1979), ERIC ED171548.** 54 Navy students in a remedial maths course, so adults and outside 11-18. "Students made significantly more errors in solving literal equations than in solving numeral equations." Errors were sorted into ten major categories. ([ERIC ED171548](https://eric.ed.gov/?id=ED171548)). Read from the ERIC abstract only, not the full text.
- **Rittle-Johnson & Star (2007), *J. Educational Psychology* 99(3), 561-574.** 70 seventh graders worked in pairs on linear equations over four days. One group compared two solution methods side by side; the other studied them one after the other. "Comparing and contrasting alternative solution methods led to greater gains in procedural knowledge and flexibility". The groups "did not differ in their knowledge of the big ideas of equation solving" ([Harvard GSE summary](https://www.gse.harvard.edu/ideas/usable-knowledge/08/12/developing-flexibility-math-problem-solving)). Read through the Harvard summary; the PDF timed out or returned 403 ([DASH copy](https://dash.harvard.edu/server/api/core/bitstreams/7312037c-9058-6bd4-e053-0100007fdf3b/content)). The equations had numbers, not letters.
- **Rittle-Johnson, Star & Durkin (2009), *J. Educational Psychology*.** 162 seventh and eighth graders learned equation solving under three comparison conditions. Seen only in a search-result summary; not read.
- **A thesis on eighth graders and literal equations** (Universidade de Lisboa repository). It reported different kinds of mistakes, with difficulties in how students read the letters and in the changed role of "=". Seen only in a search-result summary; the page is behind a bot check and was not read ([repositorio.ulisboa.pt](https://repositorio.ulisboa.pt/bitstreams/4fe36ea5-b38c-4230-b193-5986d227cddb/download)).
- **Practitioner articles, not studies:** Edwards (2008), false position for literal equations (ERIC EJ819064). Ponce & Tuba (2015), combining strategies for linear and literal equations (EJ1051648). Barker (2026), a literal-equations lesson based on electronics (EJ1518545). All from ERIC API record descriptions only.

### Inferences
- Putting a number version beside the formula version (3 = 12 / w next to t = d / r) matches the standard's "same reasoning" and Susac's finding that younger students substitute numbers. It is also a method comparison in Rittle-Johnson & Star's sense. None of these studies tested that design for formulas.
- The extra difficulty with letters, and with forms that need two operations such as a/x = b, suggests building difficulty from d = rt up to P = 2l + 2w and then F = 9/5 C + 32.

### Gaps
- I found no controlled study, with students aged 11-18, of teaching formula rearrangement (worked examples, linking to number equations, or tiles). ERIC returned only 5 records for "literal equations", and none were experiments on this age group.
- I did not find an error count for sign or inverse-operation mistakes in formula rearrangement for this age group. Search turned up only teaching resources (for example GCSE revision pages), not research.
- Not found in this pass: Torigoe & Gladding (physics students and symbolic equations; college age) and Koedinger & Nathan (2004) on story problems versus equations. Both are worth checking.
