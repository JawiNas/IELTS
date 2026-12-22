export type Skill = 'listen' | 'read' | 'write' | 'speak'

export const SKILLS: Record<Skill, { name: string; time: string; shape: string; line: string }> = {
  listen: { name: 'Listening', time: 'About 30 minutes, plus 2 to check', shape: '4 parts, 40 questions', line: 'Each recording plays once. Good listeners prepare before it starts.' },
  read: { name: 'Reading', time: '60 minutes', shape: '40 questions', line: 'About 90 seconds a question. It tests searching and matching as much as understanding.' },
  write: { name: 'Writing', time: '60 minutes', shape: '2 tasks, 150 and 250 words', line: 'Task 2 counts twice as much as Task 1, so protect its 40 minutes.' },
  speak: { name: 'Speaking', time: '11 to 14 minutes', shape: '3 parts, with an examiner', line: 'They are listening to how you speak, not judging your opinions.' },
}

export type Tip = { t: string; d: string; bad?: string; good?: string; only?: 'academic' | 'general' }

export const TIPS: Record<Skill, Tip[]> = {
  listen: [
    { t: 'Wait for the correction', d: 'Speakers change their minds, above all in Part 1. Write the first answer, but keep listening.', bad: 'I’m free on Monday afternoon…', good: '…oh, wait. This week, let’s say Tuesday.' },
    { t: 'Know the type of word first', d: 'Before the audio, decide what each gap needs: noun, verb, number, name or date. ‘Submit all the ___’ can only be a plural or uncountable noun.' },
    { t: 'Do not lose the final -s', d: 'If the speaker says ‘admission forms’, then ‘form’ is wrong. Check plurals in the last two minutes.', bad: 'form', good: 'forms' },
    { t: 'Obey the word limit', d: '‘No more than two words’ means one or two. A third word makes the whole answer wrong.', bad: 'most-awaited holiday trip', good: 'holiday trip' },
    { t: 'Listen for ideas, not matching words', d: 'If the question says ‘cheap’, you may hear ‘it won’t cost you much’. A word you hear in an option is often the trap.' },
    { t: 'Look at what is already printed', d: 'If the unit is on the form, leave it out. If it is missing, put it in.', bad: 'Pay rate: $ → $20', good: 'Pay rate: $ → 20' },
    { t: 'Let a missed answer go', d: 'Move your eyes to the next question at once. One lost mark must not become three.' },
    { t: 'In Part 3, wait for the decision', d: 'Students suggest, disagree and change plans. The question usually asks what they agreed in the end.' },
  ],
  read: [
    { t: 'Overview, then questions, then search', d: 'Take two minutes to read the title and the first sentence of each paragraph. Label each paragraph in two or three words. Then read the questions and go looking.' },
    { t: 'Not Given means the text is silent', d: 'For False you can point to the sentence that contradicts the statement. For Not Given you looked in the right place and it is not there.', bad: 'I’m not sure, so Not Given', good: 'I found the place, and it does not say' },
    { t: 'Watch the controlling words', d: 'All, only, always, never, most, some, first, main. One of these can change the answer, but they do not always mean False.' },
    { t: 'Answers do not always come in order', d: 'Multiple choice and sentence endings do. Matching headings, matching information and many summaries do not.' },
    { t: 'Do headings early, information last', d: 'Headings give you the main idea of every paragraph. By the time you reach matching information you will know where most things are.' },
    { t: 'Highlight the proof', d: 'On screen, highlight the sentence that proves your answer, then answer at once. You can try it here: select any text in a passage.' },
    { t: 'Plan 17, 20 and 23 minutes', d: 'The last text is the hardest, so give it the most time. After 90 seconds on one question, guess, mark it and move on.', only: 'academic' },
    { t: 'Plan 15, 18 and 25 minutes', d: 'Sections 1 and 2 are short texts. Save time there for the long text in Section 3.', only: 'general' },
  ],
  write: [
    { t: 'Give a clear overview', d: 'One or two sentences with the biggest trends or differences, and no figures. Band 7 asks for it.', only: 'academic', bad: 'In 2000, 62% drove, and in 2005…', good: 'Overall, driving became far less common.' },
    { t: 'Report, do not comment', d: 'In Task 1, no opinions, no guesses about reasons, nothing that is not in the picture.', only: 'academic' },
    { t: 'Choose the tone first', d: 'Ask who is reading. ‘Dear Sir or Madam’ ends with ‘Yours faithfully’. A name ends with ‘Yours sincerely’.', only: 'general' },
    { t: 'Give every bullet its own paragraph', d: 'Leave one out, or mention it in passing, and your score for the task suffers.', only: 'general' },
    { t: 'Answer every part', d: 'If the question asks for both views and your opinion, it needs all three. Highlight each part before you plan.' },
    { t: 'Two ideas, well explained', d: 'State it, explain it, give an example. Two ideas explained score higher than five ideas named.' },
    { t: 'Use fewer linking words', d: 'A linking word at the start of every sentence lowers your score.', bad: 'To begin with, technology is changing day by day and thus…', good: 'Technology is changing rapidly, and most of its effects have been positive.' },
    { t: 'Keep the tone formal in essays', d: 'No contractions or spoken forms.', bad: 'Many kids are gonna waste their time', good: 'Many children neglect their studies' },
    { t: 'Do not copy the question', d: 'Copied words are not counted. Put the topic in your own words.' },
  ],
  speak: [
    { t: 'Add a reason or an example', d: 'A one-word answer gives the examiner nothing to score. Two to four sentences is right for Part 1.', bad: 'Yes, I like it.', good: 'I do, mainly because it’s the only quiet hour of my day.' },
    { t: 'Write key words, never sentences', d: 'You have one minute in Part 2. Take the points on the card in order: who, where, what, why.' },
    { t: 'In Part 3, talk about people in general', d: 'Answer, reason, example, then the other side or a look ahead.' },
    { t: 'Leave out the forced idioms', d: 'The old advice was to prepare three. Natural pairs such as ‘close relatives’ and ‘catch up on sleep’ do more for you.' },
    { t: 'It is fine to need a moment', d: '‘I haven’t really thought about it before, but I suppose…’ is natural English. So is asking for a question to be repeated.' },
    { t: 'Finish your words', d: 'You do not need a British or American accent. Final -s, -ed and -t carry your grammar, so make them heard.' },
    { t: 'Do not memorise answers', d: 'They sound flat, and examiners change the question when they hear one. Prepare ideas instead.' },
  ],
}

export const CHANGES = [
  { then: 'Underline key words on the question paper.', now: 'The test is on computer. Highlight and make notes on screen instead.' },
  { then: 'You get time to transfer your Listening answers.', now: 'You type as you listen. You get 2 minutes at the end to check.' },
  { then: 'Reading answers always follow the passage.', now: 'Only for some question types. Headings and matching information do not.' },
  { then: 'The examiner tells you when 20 minutes have passed.', now: 'Watch the clock on your screen. Nobody will tell you.' },
  { then: 'One weak paper means the whole test again.', now: 'Many centres let you retake one paper within 60 days. Ask if your university or employer accepts it.' },
  { then: 'You must write by hand.', now: 'You type. Some countries still offer Writing on Paper, which you choose when you book.' },
]

export const PAIRS: { a: string; b: string; s: string; k: 0 | 1; why: string }[] = [
  { a: 'affects', b: 'effects', s: 'Lack of sleep ___ your concentration.', k: 0, why: 'Affect is usually the verb. Effect is usually the noun.' },
  { a: 'fewer', b: 'less', s: 'There are ___ cars on the road at weekends.', k: 0, why: 'Fewer with things you can count, less with things you cannot.' },
  { a: 'number', b: 'amount', s: 'A large ___ of people work from home.', k: 0, why: 'Number with countable nouns, amount with uncountable ones.' },
  { a: 'raised', b: 'rose', s: 'Unemployment ___ sharply in 2010.', k: 1, why: 'Rise takes no object. Raise needs one: ‘The shop raised its prices.’' },
  { a: 'economic', b: 'economical', s: 'The country enjoyed strong ___ growth.', k: 0, why: 'Economic is about the economy. Economical means not wasteful.' },
  { a: 'comprises', b: 'composes', s: 'The course ___ six modules.', k: 0, why: 'The whole comprises its parts. The parts compose the whole.' },
  { a: 'continual', b: 'continuous', s: 'I could not work because of ___ interruptions.', k: 0, why: 'Continual is repeated often. Continuous has no break at all.' },
  { a: 'choice', b: 'alternative', s: 'Trains offer a cleaner ___ to flying.', k: 1, why: 'An alternative is another option. A choice is the act of choosing, or the range.' },
  { a: 'uninterested', b: 'disinterested', s: 'A judge must be completely ___.', k: 1, why: 'Disinterested means impartial. Uninterested means not interested.' },
  { a: 'judicious', b: 'judicial', s: 'Farmers must make ___ use of water.', k: 0, why: 'Judicious means sensible. Judicial is about courts and judges.' },
  { a: 'luxuriant', b: 'luxurious', s: 'They stayed in a ___ hotel by the sea.', k: 1, why: 'Luxurious means expensive and comfortable. Luxuriant is for thick growth.' },
  { a: 'prescribe', b: 'proscribe', s: 'Doctors should not ___ antibiotics for a cold.', k: 0, why: 'Prescribe means order a treatment. Proscribe means forbid.' },
  { a: 'chronic', b: 'acute', s: 'She has had ___ back pain for ten years.', k: 0, why: 'Chronic lasts a long time. Acute is sudden and severe.' },
  { a: 'dilemma', b: 'problem', s: 'Choosing between work and family is a ___.', k: 0, why: 'A dilemma is a hard choice between two options.' },
  { a: 'forgo', b: 'forego', s: 'They ___ holidays to save money.', k: 0, why: 'Forgo means do without. Forego means go before, and is rare.' },
  { a: 'invidious', b: 'insidious', s: 'Damp is an ___ problem that spreads unseen.', k: 1, why: 'Insidious means harmful in a slow, hidden way. Invidious means unfair.' },
]

export const PLAN = [
  { w: 'Find your level', d: ['Take one full Listening and one full Reading test here, timed', 'Write one Task 1 and one Task 2 with the timer on', 'Start an error log: write the cause beside each wrong answer', 'Listen to English for 30 minutes a day'] },
  { w: 'Build skills', d: ['One text or one listening part each day', 'Two Task 1 answers and two essays, no timer', 'Record three Part 2 answers and listen back', 'Do the word pairs and dictation drills until you get full marks'] },
  { w: 'Add time pressure', d: ['Two full 60-minute Writing tests', 'Repeat both full tests in test mode', 'Practise Part 3 questions with a partner', 'Review your error log and look for a pattern'] },
  { w: 'Rehearse', d: ['Two full tests at the same time of day as your real one', 'Correct old mistakes instead of learning new material', 'Check the time, address and identity document', 'Rest the day before'] },
]
