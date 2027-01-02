// Every practice skill, in teaching order, grouped into topics.
export const TOPICS = [
  { id: 'number', name: 'Numbers and powers', skills: [
    ['factors', 'Factors, multiples and primes'], ['exponents', 'Exponents'], ['order', 'Order of operations']] },
  { id: 'decimals', name: 'Decimals', skills: [
    ['dec-add-sub', 'Add and subtract decimals'], ['dec-mul', 'Multiply decimals'], ['dec-div', 'Divide by a decimal'], ['long-div', 'Long division'], ['money-steps', 'Long money problems']] },
  { id: 'fractions', name: 'Fractions', skills: [
    ['frac-add-sub', 'Add and subtract fractions'], ['frac-mul', 'Multiply fractions'], ['frac-div', 'Divide fractions'], ['frac-compare', 'Compare fractions and decimals'], ['frac-whole', 'Find the whole from a part'], ['frac-left', 'Fractions of what is left']] },
  { id: 'ratios', name: 'Ratios and rates', skills: [
    ['ratios', 'Ratios'], ['rates', 'Unit rates'], ['units', 'Convert units'], ['ratio-puzzles', 'Ratio puzzles']] },
  { id: 'percents', name: 'Percents', skills: [
    ['fdp', 'Fractions, decimals and percents'], ['percent', 'Percent of a number'], ['percent-change', 'Discount, tax and markup']] },
  { id: 'expressions', name: 'Expressions', skills: [
    ['evaluate', 'Evaluate expressions'], ['distribute', 'Distributive property'], ['factor-expr', 'Factor expressions'], ['like-terms', 'Combine like terms']] },
  { id: 'equations', name: 'Equations', skills: [
    ['one-step', 'One-step equations'], ['equation-stories', 'Equations from stories'], ['perimeter', 'Perimeter equations'], ['inequalities', 'Inequalities'], ['two-step', 'Two-step equations']] },
  { id: 'signed', name: 'Negative numbers', skills: [
    ['opposites', 'Order and opposites'], ['absolute', 'Absolute value'], ['signed-add', 'Add and subtract with negatives'], ['signed-mul', 'Multiply and divide with negatives']] },
  { id: 'plane', name: 'Coordinate plane', skills: [
    ['plane', 'Points in four quadrants'], ['reflect', 'Reflections'], ['plane-distance', 'Distance on the plane']] },
  { id: 'relations', name: 'Rules and graphs', skills: [
    ['rules', 'Rules and tables'], ['graphs', 'Graphs of rules'], ['proportional', 'Proportional relationships'], ['rules-match', 'When two rules match']] },
  { id: 'area', name: 'Area and volume', skills: [
    ['parallelograms', 'Area of parallelograms'], ['triangles', 'Area of triangles'], ['composite', 'Area of other shapes'], ['surface', 'Surface area'], ['volume', 'Volume']] },
  { id: 'scale', name: 'Scale', skills: [
    ['scale-copies', 'Scaled copies'], ['maps', 'Maps and floor plans']] },
  { id: 'circles', name: 'Circles', skills: [
    ['circumference', 'Circumference'], ['circle-area', 'Area of circles']] },
  { id: 'data', name: 'Data', skills: [
    ['stat-questions', 'Statistical questions'], ['displays', 'Dot plots and histograms'], ['mean', 'Mean'], ['median', 'Median and range'], ['outliers', 'Outliers'], ['quartiles', 'Quartiles'], ['box-plots', 'Box plots'], ['mad', 'Mean absolute deviation']] }
].map(t => ({ ...t, skills: t.skills.map(([id, name]) => ({ id, name, topic: t.id })) }));
export const SKILLS = TOPICS.flatMap(t => t.skills);
const byId = new Map(SKILLS.map(s => [s.id, s]));
export const skill = id => byId.get(id);
export const skillName = id => byId.get(id)?.name || 'Older skill';
export const topicOf = id => TOPICS.find(t => t.id === byId.get(id)?.topic);
