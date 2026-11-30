# Audience polls

Ask a question on a slide and let your audience answer it on their phones: by picking from your answers, typing a number, rating on a scale, or sending words for a word cloud. They can also vote on which slide comes next, ask you questions, and trade in a market game. The answers appear on the slide while you talk, graphs can plot them, and a quiz reveals the correct answer when you choose. Polls take votes in **Live Present**, in the cloud version of Parallax.

## Adding a poll

1. Open **Insert** in the toolbar and, under **Interactive**, choose **Audience poll**, then **Poll**, **Quiz with a correct answer**, **Number guess**, **Rating scale**, **Word cloud**, **Q&A** or **Market game**.
2. In the right panel, write the question and its answers. A poll has 2 to 10 answers.
3. Tick **Correct** beside an answer to make the poll a quiz. A quiz can have more than one correct answer.

| Setting | What it does |
| --- | --- |
| **Let people pick several** | Voters can choose more than one answer |
| **Show votes** | **As they come in** draws the bars while voting is open; **When voting closes** holds them back |
| **Text size** | The size of the question and answers |
| **Closes at step** / **First step** | Which of the slide's clicks closes voting (a quiz shows its answer at the click after) |

A slide asks one poll at a time: if it has two, only the first takes votes.

## Number polls

A number poll asks each person for a number: a guess, an estimate, or the most they would pay. Set **Answer with** to **A number**, then:

| Setting | What it does |
| --- | --- |
| **Lowest** / **Highest** | The range answers can be in; the slide's chart spans it |
| **Before** / **After** | Units written around each number, such as `$` or ` km` |
| **Correct answer** | Optional. Makes the poll a quiz, marked on the chart when you reveal it |

The slide shows how the answers spread, with their median. Phones show a box to type the number in.

## Ratings

A rating asks each person for a point on a scale, such as 1 to 5. Set **Answer with** to **A rating**, choose the **Scale** (from 1 to 3 up to 0 to 10), and say what the **Low end** and **High end** mean. The slide shows a bar for each point, with the average. Phones show the points as buttons.

## Word clouds

A word cloud asks for words or short phrases (up to 40 characters). Set **Answer with** to **Words**, then choose how many each person can send (1 to 5). The commoner a word, the bigger it's drawn; capital letters don't make a word different.

**Approve words before they show** is on at first. In Live Present, a word stays off the screen until you approve it:

1. In the editor, choose **Review** in the red **LIVE** bar.
2. Open the review page on your phone with the QR code, or on this computer on a screen your audience can't see.
3. **Approve** or **Hide** each word, or **Approve all**. A word you approve stays approved if more people send it.

The slide shows how many words are waiting. With approval off, words show as they arrive, and you can still hide any from the review page. Anyone with the review page's link can approve words, so don't show it to your audience. It stops working when the session ends.

## Letting the audience choose the next slide

A poll's answers can each lead to a slide, such as two topics to explore. Add a poll after the slides it can lead to, tick **Answers choose the next slide**, and pick a slide under **Goes to** for each answer.

In Live Present, the first click closes voting and marks the winner; the next goes to its slide. Ties go to the first of them. Presented any other way, clicking an answer goes to its slide, so a shared presentation can be explored at the reader's pace.

## Questions from your audience

Add **Q&A** to a slide. From the moment Live Present starts, phones can ask questions and upvote each other's, whatever slide is showing. The Q&A's slide lists the questions, the most upvoted first. A presentation uses its first Q&A.

**Approve questions before they show** is on at first. Choose **Review** in the **LIVE** bar to approve or hide questions, and to mark them **Answered**, which takes them off the slide. Each person can have 5 questions waiting or showing at once.

## The market game

A market game is a classroom double auction. Each phone becomes a **buyer** with a private value for one unit, or a **seller** with a private cost to make it, drawn from the range you set. Buyers send the most they'll pay (at most their value) and sellers the least they'll take (at least their cost). Orders stay hidden while the market is open.

1. The first click closes the market. It matches the highest offers with the lowest prices while they cross, at one **price** in the middle, and the slide shows supply, demand and that price. Phones say whether they traded, and what they earned.
2. The next click draws the true values and costs, their **equilibrium** price, and how much of the possible gains the market made.

For another round, duplicate the slide: everyone gets a new part. A graph can plot a market's `quantity`, `bid`, `ask`, `value` and `cost`.

## Plotting the answers

A graph can plot any poll's answers, and draws them as they come in during Live Present.

- **Quickest:** select a number poll and choose **Add a graph of the answers**. The new slide's graph sorts the answers, each against how many answered at least that much. Asked for the most each person would pay, it draws your audience's own demand curve.
- **Your own graph:** in the graph editor, choose **+ Data** and pick the poll under **Poll answers**.

| Poll | Columns |
| --- | --- |
| Number | `answer`, `at_least` and `at_most`: how many answered that or higher, or lower |
| Number (histogram) | `from`, `to` and `count`: draw as bars from `from` to `to` |
| Options | `option` (1, 2, 3…), `label`, `votes` and `share` (percent) |
| Rating | `value` (each point), `count` and `share` (percent) |
| Word cloud | `rank` (1 for the commonest), `word` and `count`; only words on the screen |
| Market | `quantity`, `bid` and `ask` (sorted), and once revealed `value` and `cost` |

The editor draws these from made-up sample answers. In Live Present the graph starts empty and fills as people answer, widening its axes to fit them unless you've moved the view. A poll that shows votes only when voting closes keeps its graphs empty until then. Add equations to the same graph to compare the class with a model.

## Taking votes

1. Open the menu beside **Present** and choose **Live Present**. The deck opens in a new window.
2. Move to a poll slide. It shows a QR code, a short address and a six-character code, and voting opens.
3. Your audience scans the code, or types the address, and taps an answer. They can change it until voting closes.
4. Press → (or your clicker) to close voting. On a quiz, press it again to show the correct answer.

The badge at the top right of the presenting window shows the session's code and how many phones are connected. Going back to a poll opens it again, with the votes it already has; changing its answers starts its votes again. When you're done, choose **Stop Live Session** from the same menu.

## Results after a session

Open the menu beside **Present** and choose **Poll results…** to see what each session of the last 30 days was answered and asked. **Download CSV** saves a session's answers as a spreadsheet file, a row an answer, with each word's or question's review status, each question's upvotes, and each market order's private value or cost. The file doesn't say who gave an answer, or when.

## What your audience sees

The phone page shows only the current question, with large buttons to answer it, or boxes for a number or words. It needs no account or app. After voting closes it shows the results (for a word cloud, the words on the screen), and for a quiz, whether they got it right (or how far off their number was).

People who open the **Live Present** link to follow your slides see each poll with a link to answer it; their copy never includes a quiz's correct answers.

## Privacy and limits

- Votes are anonymous. The presenter sees how many chose each answer, and the numbers, ratings, words, questions and orders given, not who.
- Each phone gets one vote, replaced if it answers again. A determined person with several devices or browsers can vote more than once.
- On the free plan, up to 50 phones can vote in a session; paid plans allow 500.
- A session ends when you stop it, or after 12 hours without activity. Sessions and their votes are deleted after 30 days.

## Outside a live session

In a shared link, an exported HTML file or a PDF, a poll shows its question and answers, or what to answer with. A quiz shows the correct answer at a click (its own page in the PDF). Graphs of its answers say that they show in Live Present. The self-hosted version and the desktop app can't take votes.
