English · [日本語](README.md)

# Aeneas Thread Cipher - Learn an ancient cipher by threading and unthreading a disk

![GitHub Repo stars](https://img.shields.io/github/stars/ipusiron/aeneas-thread-cipher?style=social)
![GitHub forks](https://img.shields.io/github/forks/ipusiron/aeneas-thread-cipher?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/ipusiron/aeneas-thread-cipher)
![GitHub license](https://img.shields.io/github/license/ipusiron/aeneas-thread-cipher)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/aeneas-thread-cipher/)

**Day132 - 200 Security Tools with Generative AI**

Explore the disk described by Aeneas Tacticus and learn how holes and thread can record a sequence of characters.
Thread and unthread the disk one step at a time, then restore the original character sequence from the reversed intermediate result.
Compare the standard disk, custom mappings, and an added shift to understand which information is being kept secret.

## 🌐 Demo

👉 **[https://ipusiron.github.io/aeneas-thread-cipher/](https://ipusiron.github.io/aeneas-thread-cipher/)**

Try it directly in your browser.

For local use, open [index.html](index.html) from this folder in your browser.

## 📸 Screenshots

![The Encrypt tab with HELLO recorded on the disk](assets/en/screenshot.png)

> *The completed disk for HELLO. The thread passes through the central auxiliary hole between the consecutive L characters.*

![The Decrypt tab showing collected OLLEH and restored HELLO](assets/en/screenshot-decrypt.png)

> *Decryption preserves both OLLEH in removal order and HELLO after restoring the text order.*

Use the moon icon at the upper right to switch to dark mode, or the sun icon to switch to light mode.

## ✨ Features

| Tab | Actions and learning goals |
|---|---|
| Encrypt | Inspect input preparation and thread character holes. Apply the completed disk to Decrypt |
| Decrypt | Remove thread from the last hole one step at a time, collect reversed text, then restore its order |
| Advanced | Add a Latin-alphabet shift, edit mappings and character sets, exchange mapping JSON, and use other tools |
| Theory | Explore 8 cards and 12 questions about holes, repeated letters, reversal, classical ciphers, sources, and reconstructions |

- Play, pause, resume, step forward, step back, and jump to the start or end
- Playback speeds of 0.5×, 1×, and 2×, plus an option to omit movement animation
- Front and back views, character labels, mapping lists, and threading records
- Standard Latin 26 and Greek 24 presets, plus custom disks with 1–64 characters
- Japanese and English, light and dark themes, and keyboard operation

## 📖 How to use

Help at the upper right groups instructions under headings for the procedure, disk reading, Advanced features, input, controls, and data handling.
Close Help with its upper-right × button or the Escape key.

### Record and read the initial HELLO example

1. Open Encrypt and check the initial input, `HELLO`.
2. Choose “Next step” or “Play.” The route is `H → E → L → auxiliary → L → O`, taking 6 steps.
3. When threading is complete, choose “Apply completed disk to Decrypt.”
4. Unthread one step at a time in Decrypt. The auxiliary hole adds no character, so the collected text after 6 steps is `OLLEH`.
5. Choose “Restore text order” to obtain `HELLO`. The intermediate `OLLEH` remains visible.

The transfer copies the completed disk's mapping and actual threading record.
Later changes to the encryption input or mapping do not change the disk being decoded until you apply it again.
To transfer a disk that is still in progress, first use “Finish” to complete threading.

### Inspect input preparation

The Latin preset converts lowercase letters to uppercase and removes spaces, unregistered numbers, and punctuation or symbols.
`A-1A` becomes `AA`, with one digit and one symbol shown as removed.
Its route is `A → auxiliary → A`, taking 3 steps.
The removed information is not recorded in the thread, so decryption cannot restore `-1`.

The Greek preset converts lowercase letters and final sigma to the corresponding uppercase characters, and removes supported accents and diaereses from those letters.
Unregistered letters produce errors instead of being transliterated automatically.
A custom disk can retain numbers and symbols that you explicitly register.
The Greek example `ΑΛΛΑ` takes 5 steps including the auxiliary hole; its collected text is also `ΑΛΛΑ`.

### Change the character set and layout

Open “Edit disk characters and layout” in Advanced to create a draft.
Enter one custom character per line, swap characters between two holes, or choose “Shuffle layout.”
The active disk remains unchanged until you choose “Apply this layout.”
If the new set lacks characters needed by the current message, the tool blocks application and lists the missing characters.

“Copy applied mapping” exports JSON containing the character set and hole mapping.
It does not include the message or threading record.
The recipient pastes the JSON, loads a validated draft, and applies it explicitly.

### Add a shift and separate the stages

In Advanced, applying a shift of `+3` to Latin `HELLO` produces `KHOOR` for threading.
Decryption separates removal order `ROOHK`, restored order `KHOOR`, and the final `HELLO` after undoing the shift.
Shifts always use A–Z order, even when the physical hole layout is shuffled.
The added shift is a modern teaching extension.

| Stage | Basic disk | With a +3 shift |
|---|---|---|
| Prepared plaintext | HELLO | HELLO |
| Text recorded in thread | HELLO | KHOOR |
| Threading steps | 6 | 6 |
| Removal order | OLLEH | ROOHK |
| Restored text order | HELLO | KHOOR |
| After undoing the shift | Not needed | HELLO |

### Preserve work in progress

Changing language, theme, character labels, or viewing side preserves the input and current step.
Playback pauses when you change tabs or the page becomes hidden.
“Start” resets the procedure while retaining the input and display preferences.
Moving backward clears results that depend on later steps so that results match the current progress.

## 🎯 Use cases

**Ways of using this tool in particular**

1. Learn last-in, first-out by changing the retrieval order. A programming learner records `HELLO` in 6 steps and follows its removal as `OLLEH`. The physical procedure illustrates stack order, while the non-character auxiliary step must be counted separately.
2. Identify information lost before recording. A data-entry designer enters `A-1A` in the Latin preset and inspects its conversion to `AA`. Removing one digit and one symbol makes them unrecoverable, illustrating the distinction between input preparation and a reversible transformation.
3. Distinguish consecutive repetition from a later revisit. A puzzle author compares `AA`, routed as `A → auxiliary → A`, with `ABA`, routed as `A → B → A`. Both take 3 steps, but revisiting a character hole does not always require an auxiliary hole.
4. Choose a character set for a specific message. A workshop or family can plan a disk with the four character holes H, E, L, and O, plus one auxiliary hole. This set still records `HELLO` in 6 steps. The web display does not test hole diameter or thread friction, so physical dimensions need separate experiments.
5. Explain processing stages and restoration order. A trainer follows `HELLO → KHOOR → ROOHK → KHOOR → HELLO` and identifies the stage of each transferred string. Importing already shifted text without shifting it again illustrates how applying a stage twice can produce mistakes.

In a history lesson, switching between standard Greek 24 and the modern Latin 26 version helps separate source descriptions from teaching choices.
For self-study, predict the removal order of a short message and check it one step at a time.
For creative puzzles, use clues about the mapping and the end from which to read; the method is not suitable for protecting real confidential information.

## 🔄 Working with other tools

| Tool | Data and transfer procedure |
|---|---|
| [Mirror CipherLab](https://ipusiron.github.io/mirror-cipherlab/) | “Open in reverse tool” sends the completed removal-order text. It requests full character-order reversal without mirror-glyph conversion |
| [Caesar Cipher Wheel Tool](https://ipusiron.github.io/caesar-cipher-wheel/) | Copy prepared Latin text or shifted text, open the tool in another tab, and paste it. Select the operation and key there too |

“Use a result from another tool” lets you identify pasted text as plaintext, already shifted, order restored, or shift undone.
Selecting the completed stage allows you to continue without repeating that transformation.
Other tools do not send their results back automatically.

Direct transfer to Mirror is restricted to one-code-point characters that can be joined without changing character boundaries.
Long URLs use a normal link with manual copying instead.
If joining changes grapheme boundaries, copying and direct transfer are disabled, and this tool displays the characters separately.
Related tools include [Zigzag CipherLab](https://ipusiron.github.io/zigzag-cipherlab/) for paths and [Ropework Crossing Trainer](https://ipusiron.github.io/ropework-crossing-trainer/) for rope crossings.

## 🔬 Historical sources and teaching rules

Chapter 31.16–22 of Aeneas Tacticus's siegecraft treatise describes methods using a bone, a piece of wood, and a wooden disk.
The disk passage describes holes for 24 letters in normal order, additional central holes, using a central hole for consecutive identical letters, and reading back in reverse order.
See the [English translation](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.16) and [Greek text](https://penelope.uchicago.edu/Thayer/H/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.21).

This tool uses one central auxiliary hole and evenly spaced perimeter holes.
The Latin version, custom character sets, arbitrary mappings, added shifts, and input preparation are teaching extensions.
Characters on the disk are labels for learning the hole mapping.
They do not reproduce proven ancient inscriptions.

Research checked as of December 4, 2026 did not identify physical evidence establishing whether ancient disks were inscribed.
The [HNF museum account](https://blog.hnf.de/aeneas-tacticus-der-erste-kryptologe/) describes operation without visible letters; this interpretation is distinguished from evidence about an ancient object.
Theory also introduces [Collard's research](https://bcs.fltr.ucl.ac.be/FE/08/stegano.htm), [Diels's reconstruction diagram](https://digital.ub.uni-paderborn.de/download/pdf/7286347.pdf#page=94), [Diepenbroek's research](https://www.ancienthistorybulletin.org/subscribed-users-area/wp-content/uploads/2022/12/Diepenbroek.pdf), and the [Kotsanas museum reconstruction](https://kotsanas.com/exhibits/cryptography/aeneas-cryptographic-disc/), keeping their subjects and evidential limits distinct.

The 12 questions in Theory cover character order, unlabelled disks and shifts, secret mappings, the reading end, alternative scripts, two colored threads, and 3D printing, among other questions raised during development.
Two-thread operation and STL export are not implemented.

## 💡 Extension ideas (not implemented)

These modern proposals are documented in this README for further exploration. They have not been implemented in the app or physically prototyped. They are not ancient practices established by the source, and their novelty has not been comprehensively investigated.

### Connections with locks and knotted cords

Aeneas discusses gate fastenings, cord signals, and separate custody of three dissimilar bolt-pins in [chapters 18–20](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/D%2A.html#18), and threaded communication in [31.17–22](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.17). This does not establish a direct technological lineage between the disk and locks.
Comparable uses of cords include [clay seals covering knots on containers](https://www.metmuseum.org/art/collection/search/567747) and [Andean khipu boards with cords passing through holes beside names](https://doi.org/10.25222/larr.1032) (Hyland et al., 2021). Neither demonstrates transmission from Aeneas's disk. The disk passage describes hole order, without prescribing knots as symbols, joined cords, or branching routes.

### Ten extension ideas

| Idea | Arrangement | What to investigate |
|---|---|---|
| Stopper and end markers | Different knots mark the start and finish | Prevent accidental withdrawal; untie oversized knots before removal |
| Joined sections | Connect cords at word or message boundaries | Agree on order and direction; joining alone adds no secrecy |
| Branching route | Tie subsidiary cords into a web | Define where paths join and how to select a branch |
| Repeat counts | Mark a repeated letter with a knot count | Read counts before undoing them; compare with auxiliary holes |
| Check cord | Record a sum of hole numbers for each block | Detect some mistakes; sums miss reordered letters and provide no authentication |
| Two-disk shares | Record random text and plaintext plus that text separately | Recover the message using both disks |
| Sealed end | Cover the final knot with a seal | Investigate traces of removal; a visible route may still be readable |
| Opaque cover | Enclose the route and seal the cover | Compare concealment with evidence of opening |
| Release-order puzzle | Arrange cords to constrain one another | Test whether the intended release sequence actually works |
| Cyclic-start exercise | Join the ends and hide the reading start | A known single cycle of L characters has at most 2L readings when only start and direction are unknown |

### Inspecting a seal and cover

A proposed 3D-printed disk could have separate fastening holes, recesses for knots, and a cover with sealing holes.
Exchange transparent and opaque covers to compare keeping thread in place, hiding its route, and leaving traces of opening.
A seal does not itself prevent reading an exposed route, and resistance to opening or resealing requires physical experiments.
Hole size, knot size, friction, and cover gaps need physical adjustment. Photographing the route or rethreading it after reading also means that unthreading alone does not make a message readable only once.

### Reading two disks together

Use the known principle of additive secret sharing: assign A=0 through Z=25, add matching positions, and take the remainder after division by 26 (`mod 26`).

```
Plaintext: HELLO
Disk 1:    TCXFJ
Disk 2:    AGIQX
```

Disk 1 holds random text R; disk 2 holds `(plaintext + R) mod 26`.
For the first character, H + T = 7 + 19 = 26, which wraps to A.
Subtract disk 1 from disk 2, wrapping back into 0–25, to recover the plaintext.
After unthreading both disks and skipping auxiliary holes:

```
Disk 2:    XQIGA
Disk 1:    JFXCT
Subtract:  OLLEH
Reverse:   HELLO
```

Choose every random character independently and uniformly, use the same length as the plaintext, never reuse the random text, and keep the disks separately.
The randomness must also be independent of the plaintext. Do not add knots or colors that disclose the original message; align the character positions and reading directions on both disks.
Under these assumptions, at a fixed length, either share alone reveals no plaintext content mathematically. Length remains visible, authentication is absent, and this result does not certify the security of a physical construction.

### Following a branching web with a control cord

Give junction exits numbers and use a separate control cord to specify choices such as `2 → 1 → 3`.
Define the start, direction, exit numbering, and stopping rule, including dead ends and revisits. Mere crossings remain separate; only designated junctions permit changing cords.
Define the reading route separately from the physical order of undoing knots and removing cords. A branching web does not automatically preserve the original disk's reverse-order unthreading property.
This connects ropework with graph traversal, but possible routes may be enumerable. Treat it as a puzzle proposal requiring a physical trial.

## 🔒 Data handling and limitations

Message, mapping, and route calculations run in the browser without sending them to external APIs.
Language, theme, and label visibility are the preferences saved automatically.
Messages and mappings are not automatically saved for the next visit; explicitly copy results you want to keep.
Copying uses the operating system clipboard.

External links open in a separate tab when you activate them.
The Mirror transfer URL contains the intermediate text, which can remain in the URL, browser history, or a link shared with someone else.
Using a URL fragment does not guarantee secrecy.

| Item | Limit and treatment |
|---|---|
| Character holes | 1–64, plus a separate auxiliary hole |
| Prepared message | 1–100 graphemes |
| Threading steps | At most 199 |
| Raw input | 2,000 UTF-16 code units |
| One registered character | One grapheme, at most 32 code points |
| Mapping JSON | 30,000 UTF-16 code units |

Over-limit input and unregistered letters remain visible, and recording does not begin.
Complex Unicode characters are segmented with `Intl.Segmenter`; custom disks are unavailable in browsers without it.
Whitespace and control characters cannot be registered as character holes.

A standard disk can be read when its mapping and reading procedure are known.
Hiding character labels is a viewing option, not a way to keep the mapping secret.
Adding an arbitrary mapping or shift does not establish security for modern confidential information.
The animation illustrates front and back paths and hole passage; it does not simulate tension, friction, or tangling.

## 📁 Directory structure

```text
aeneas-thread-cipher/                      # Product folder
├── .gitattributes                         # Line-ending rules
├── .gitignore                             # Git exclusions
├── .nojekyll                              # Disable Jekyll on GitHub Pages
├── .github/                               # GitHub automation
│   └── workflows/                         # Workflow definitions
│       └── test.yml                       # Run tests on pushes and pull requests
├── index.html                             # Page and script loading
├── style.css                              # Layout, themes, and responsive styles
├── app.js                                 # UI actions and state
├── core.js                                # Input preparation and cipher logic
├── disk.js                                # Disk and thread animation
├── content.js                             # Bilingual theory and help
├── diagrams.js                            # Theory diagrams
├── package.json                           # Dependency-free test commands
├── tests/                                 # Node built-in tests
│   ├── core.test.cjs                      # Input, mapping, and round-trip checks
│   ├── motion.test.cjs                    # Drawing coordinates and transition checks
│   ├── html.test.cjs                      # Page structure and hardening checks
│   ├── contrast.test.cjs                  # Color contrast checks
│   ├── readme.test.cjs                    # README examples and reference checks
│   └── format.test.cjs                    # Formatting checks
├── assets/                                # Japanese interface screenshots
│   ├── screenshot.png                     # Completed encryption view
│   ├── screenshot-decrypt.png             # Removal order and restored text
│   └── en/                                # English interface screenshots
│       ├── screenshot.png                 # Encryption view in English
│       └── screenshot-decrypt.png         # Decryption view in English
├── README.md                              # Japanese documentation
├── README.en.md                           # English documentation
├── VALIDATION.md                          # Validation scope and remaining checks
├── CLAUDE.md                              # Development guidance and invariants
└── LICENSE                                # MIT license
```

## 💻 Requirements and validation

The tool runs in browsers that support JavaScript and Canvas 2D.
Browser use requires no build or package installation.
Node.js 22 or later can run the tests without dependencies.
All 29 Node automated tests pass.

```sh
npm test
```

To serve the folder over local HTTP with Python installed, run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000/` in your browser.
Basic operation has also been checked by opening `index.html` directly.

Chromium, WebKit, and Firefox were checked at 320px, 390px, and 1280px in every combination of Japanese or English and light or dark mode.
Across 36 conditions and all four tabs, 144 tab views showed no horizontal overflow; normal interaction checks produced no JavaScript exceptions or console errors.
Animation pause and resume, auxiliary holes, and basic and Advanced round trips were checked at each width in all three engines. Direct file opening was also checked in each engine.
Custom disks, 100-character and 199-step cases, and reduced motion were additionally checked in Chromium.

Transfers through the public Mirror CipherLab and Caesar Cipher Wheel Tool interfaces were checked in Japanese at 320px and English at 1280px.
Checks covered reversal from `OLLEH → HELLO`, the round trip `HELLO → KHOOR → ROOHK → KHOOR → HELLO`, and importing completed stages without applying the same transformation again.
The scope and limitations of local validation before the initial release are recorded in [VALIDATION.md](VALIDATION.md).

## 📄 License

The source code and original diagrams are licensed under MIT.
See [LICENSE](LICENSE) for details.
The tool has no external library dependencies.
Text, diagrams, and product photographs at linked sources belong to their respective rights holders and are not covered by this tool's MIT license.

## 🛠️ About this tool

This tool was developed as part of the “200 Security Tools with Generative AI” project.
The project creates and publishes a range of security-related tools over 100 days with assistance from AI.

Visit the [project introduction](https://akademeia.info/?page_id=44607) for details and other tools.
You can also find related tools at [Hacking Lab Online](https://hackinglab.online/?lang=en).
You can mark your progress with this tool on [its card at Hacking Lab Online](https://hackinglab.online/?lang=en#day132).
