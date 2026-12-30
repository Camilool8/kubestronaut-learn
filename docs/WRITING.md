# Writing a lesson

How the words of a lesson are written: its title, summary, steps, notes and recap (`en.yaml`). The picture has its own guide, [Visual vocabulary](visual-vocabulary.md). Read both before writing.

The numbers here are tests (`tests/unit/lesson-writing.test.ts`). Each rule says why it exists, and the sources are at the end.

## Who we write for

One person. They use a computer well and have typed a few commands. They have never run a server, they do not know what a kernel is, and English may be their second language.

Being basic is not being childish. We keep every technical term the reader will meet later, and explain it in words they already have. People who know the subject also read plain text faster.

## One step

A step is one idea, read in about ten seconds beside a picture.

| Rule | Limit |
| --- | --- |
| Words in a step's body | 45 at most |
| Words in a sentence | 20 at most, and mostly 12 or fewer |
| Paragraphs | 1 to 3, of one or two sentences |
| New terms | 1, or 2 when they only make sense together |
| Bold | 1 or 2 phrases, of 5 words at most |

1. **Say the point first.** The first sentence is what the reader keeps if they read nothing else. Not "Virtualisation was the next step", but "A virtual machine is a computer made of software."
2. **Problem, then answer.** Say what hurts before naming the tool that fixes it. A tool with no problem is only a word to memorise.
3. **Concrete, then general.** "App B takes most of the machine", then the rule, if it is needed at all.
4. **Explain a term where it first appears, in the same breath.** "A **process** is a running program." Then use that same word every time. Never swap it for a synonym.
5. **Short, common words.** Use, not utilise. Start, not commence. Need, not require. No idioms, no jokes.
6. **Speak to the reader.** "You", present tense, active voice. Not "the reader", not "it can be observed". Never "just", "simply" or "easy": they tell a stuck reader it is their fault.
7. **Do not describe the picture.** The reader is looking at it. Point at it only to say what a thing stands for: "The dashed places are wasted space."
8. **Leave out what the step does not need.** If the reader could skip a sentence and still answer the recap's question, cut it.

### Bold

Bold is what a reader sees when they only skim, so the bold words of a step must carry its idea alone. Bold a new term where it is explained, or the few words that are the point. Bold too much and nothing stands out.

`code` is for what someone types or reads on a screen: a command, a file, a field. A thing's name is not code.

### Notes

A note exists for one reason: without it, a reader would believe something false. "Is a container a small virtual machine? No, …"

Dates, versions, who wrote it and where it shipped do not go in a note. They are interesting, and that is the problem: they take attention from the idea. The source link under the step holds them. When the history is the lesson, it goes in the step itself.

### Comparisons

One comparison for one idea, then leave it. It must be something everyone knows, and it must not break one sentence later. With a picture beside the text, most steps need none.

## From one lesson to the next

A lesson has 200 to 350 words. That is one or two minutes of reading, and a few more with the picture. Most readers press "Next lesson" seconds after the last step.

- **Never remind the reader of the lesson before.** They saw it seconds ago. No "Lesson 0.1 ended with…", no "as we saw", no "go back to".
- **The picture does the reminding.** A lesson opens on what the last one drew, so someone returning after a week is not lost either. They also have the "previous lesson" link.
- **End on the question the next lesson answers.** One sentence, as a problem, in `leadsTo`. The page shows it under "Lesson complete": "Do apps need a whole operating system each to stay apart?"
- **Open on the problem, not on a plan.** No "in this lesson you will learn".
- **Bring an idea back only after a gap.** When a lesson needs something from an earlier chapter, repeat its meaning in a few words where it is used: "etcd, the cluster's database". No lesson number.
- **Do not point ahead.** "Lesson 12.6 explains this" helps nobody now. If the reader needs it, explain it. If not, leave it out.
- **A term is explained once per chapter.** The first lesson of a later chapter that uses it explains it again, in a few words.

| Gap since the reader saw it | What to do |
| --- | --- |
| The step before | Nothing |
| The lesson before | Nothing in words. The picture carries it |
| Earlier in this chapter | Use the term, with no explanation |
| An earlier chapter | The term and a few words of meaning |

## The recap

Reading a summary feels like learning, and does little. Answering a question does much more. So a recap is short, and ends with a question.

- One line for each idea, 3 at most, each opening with its term in bold. 45 words in all.
- `check`: one question with its answer hidden until the reader asks for it. Ask why, or what would happen. Not "what is a cgroup?" but "Two apps share a server and one is slow. What would you look at?" The answer is one or two sentences, 30 words at most.
- From the second chapter on, some `check` questions ask about an earlier chapter. A gap makes the answer harder to find and easier to keep.

## Exam details

Some facts are worth knowing for an exam and still do not belong in a step: a list of values, a default, a rounding rule. They go in `examDetails`, and the chapter page shows them, under the name "Exam questions", before its checkpoint, as questions with closed answers.

- 3 to 6 for a lesson an exam covers. None for a lesson no exam covers.
- One fact each. The question has 20 words at most, and the answer 40.
- The answer names its source, a page of the documentation.
- Never repeat what a step already says, and never put here what a step needs to be understood.

## The exercise

"Try it" (`tryIt`) lets the reader see the lesson happen on a cluster of their own.

- `lead` says what the reader will do and find out, in one sentence.
- 5 steps at most, each with one sentence that says what to do and up to 4 commands. A sentence has 20 words at most.
- `see` says what the screen shows when all is well.
- Files are shown as files. No `printf` or `cat <<EOF`: the reader saves the file and sees what is in it.
- The last step removes what the exercise made, and says what stays on the node.
- Run every command on a throwaway cluster before you publish it, one right after the other: a reader pastes a whole box. Wait for a state with `kubectl wait`, never with "after a few seconds". If the exercise needs more than a plain test cluster, say so in `needs`.
- No exercise is better than one that most readers cannot run. Leave `tryIt` out when the lesson needs several gigabytes or a paid service. The section then shows the simulator's tasks from `practice.yaml` alone, if the lesson has any.

## Titles, labels and summary

- A step's `label` says the point: "Most of each server sits unused", not "Idle machines".
- A `label` has about 35 characters at most: on a phone it stands above the picture, on one line.
- The summary is one or two sentences: the question the lesson answers.
- Labels in the picture and words in the text are the same words.

## Clear must stay true

Every fact still has a source (`content/METHOD.md`). A simpler sentence may say less than its source, never something else. If the simple version would be false, make it narrower: "changes which files an app sees" is simple and true; "locks the app in" is simple and false.

## Before you call it done

1. Read only the labels and the bold words. Do they tell the lesson?
2. Read it aloud. Where you run out of breath, split the sentence.
3. Point at each technical word. Was it explained here, or earlier in this chapter?
4. Cut a sentence from every step. If nothing is lost, leave it out.
5. Answer the `check` using only the lesson.

## An example

Before (31 words, and no idea in it is new):

> Go back to one server with **one operating system** and no virtual machines. Lesson 0.1 ended with a whole guest operating system per app; here the three apps share one again.

After:

> These three apps share one operating system. So they also share what is on it: its **files**, its **processes** and its network address.
>
> A process is a running program.

## Where the rules come from

What the evidence says, and how far it goes. Most studies are of classrooms or narrated animations, not of pages like ours, so the exact limits above are our choice.

| Rule | Source | What it says |
| --- | --- | --- |
| Leave out what is not needed; notes | [Mayer, multimedia principles](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf) | Learning improved when extra material was removed, in 18 of 19 tests (median effect 0.86) |
| No trivia | [Sundararajan and Adesope, 2020](https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning) | 58 studies: interesting but irrelevant details lower learning, more so beside a diagram |
| Speak to the reader | Mayer, same paper | Conversational wording won 13 of 15 tests (median 1.00). It may fade in long lessons |
| Bold, sparingly | Mayer, same paper | Highlighting helps (26 of 28 tests, median 0.70), most for beginners and when used sparingly |
| Small steps, at the reader's pace | Mayer, same paper; [Rosenshine](https://www.aft.org/sites/default/files/Rosenshine.pdf) | Lessons cut into parts won 7 of 7 tests; too much new material at once confuses |
| Explain terms early | Mayer, same paper | Knowing the names of the parts first won 10 of 10 tests (median 0.78), for beginners |
| One idea; concrete first; why; one-idea comparisons | [Julia Evans, Patterns in confusing explanations](https://jvns.ca/blog/confusing-explanations/) | From practice, not a study |
| Keep the real terms | [Julia Evans, Simple explanations](https://jvns.ca/blog/2020/11/15/simple-explanations-without-sounding-condescending/) | Without them the reader cannot search for more |
| Half the words, easy to scan | [Nielsen Norman Group](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/) | Half the words: 58% better usability. Concise, scannable and neutral together: 124%. One site, 1997 |
| Short sentences | [GOV.UK](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/) | Split sentences over 25 words. Skilled readers prefer plain English too |
| Common words, no idioms | [Google, global audience](https://developers.google.com/style/translation); [Kubernetes style guide](https://kubernetes.io/docs/contribute/style/style-guide/) | Easier for people reading in a second language |
| Same word for the same thing | [Google, Words](https://developers.google.com/tech-writing/one/words) | Use a term consistently once it is introduced |
| No reminder after seconds | [Cepeda and others, 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/) | A longer gap before a review first raises later recall, then slowly lowers it. The best gap was days to weeks, not seconds |
| Why not open with a review, as in class | Rosenshine, same paper | Recommends 5 to 8 minutes of review at the start of a class. Classes are usually a day apart; our lessons are seconds apart |
| A question instead of a summary | [Dunlosky, 2013](https://www.aft.org/ae/fall2013/dunlosky) | Self-testing and spreading practice out worked best. Rereading and summarising fared worse |
| Reading time | [Brysbaert, 2019](https://www.bps.org.uk/research-digest/most-comprehensive-review-date-finds-average-persons-reading-speed-slower) | About 238 words a minute for English non-fiction |
