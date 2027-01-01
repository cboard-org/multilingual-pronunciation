# Cboard pronunciation review

[Open the listening playground](https://cboard-org.github.io/multilingual-pronunciation/)

Compare 137 illustrated labels across 13 languages. Choose your language, check the picture and English meaning, then select **Play both**. The first reading uses the Cboard text. The second tries a different spelling or pronunciation cue. Select the reading that fits best, **Sound the same**, or **Neither works**. Use the arrows to skip, or **Browse** to find a word. You can undo your latest vote in the current session.

Use the speaker menu to choose a voice and speed. Some browsers omit local voices from their list. Only confirm the device voice if the test actually speaks your language. If it does not, install a matching system voice or use another device. Online voices may send the text to their speech provider.

Votes stay in browser storage for each voice and speed. **Download** saves all your votes as a JSON file with the source keys and voice settings. Share that file with the Cboard team if you want them to see your feedback. The playground has no analytics or automatic submissions. It does not update translations.

## Which reading should I choose?

Choose the pronunciation a communicator would expect for the picture. A trial can be worse than the original. Some cards deliberately check whether the voice already handles a word correctly. **Spelling** indicates a written form to review. **Spoken form** tests an optional reading cue, such as Japanese kana or Ukrainian stress. **Check meaning** calls for context or a native speaker's judgment.

| Language                                                                                | Locale | Cards | Listen for                                                |
| --------------------------------------------------------------------------------------- | ------ | ----: | --------------------------------------------------------- |
| European Portuguese                                                                     | pt-PT  |    15 | água, carne moída                                         |
| Spanish                                                                                 | es-ES  |    26 | máscara de oxígeno, círculo                               |
| Albanian                                                                                | sq-AL  |    20 | një orë, kam nevojë                                       |
| Albanian in North Macedonia                                                             | sq-MK  |     1 | kapelë noti                                               |
| Italian                                                                                 | it-IT  |     9 | pèsca for the fruit, volàno for a shuttlecock             |
| Ukrainian                                                                               | uk-UA  |     9 | стетоско́п, гіпопота́м                                      |
| Dutch                                                                                   | nl-NL  |     6 | één uur, shampooën                                        |
| Japanese                                                                                | ja-JP  |    23 | 辛い as からい for spicy food, 金星 as きんせい for Venus |
| Turkish                                                                                 | tr-TR  |     9 | Neptün, gevrek kâsesi                                     |
| [Greek](https://cboard-org.github.io/multilingual-pronunciation/?lang=el-GR)            | el-GR  |     4 | Stress in έλατο and άμπελος                               |
| [French](https://cboard-org.github.io/multilingual-pronunciation/?lang=fr-FR)           | fr-FR  |     5 | Vowels in chêne, scalène and Thaïlande                    |
| [Romanian](https://cboard-org.github.io/multilingual-pronunciation/?lang=ro-RO)         | ro-RO  |     1 | Placement of ă in daltă                                   |
| [Norwegian Bokmål](https://cboard-org.github.io/multilingual-pronunciation/?lang=nb-NO) | nb-NO  |     1 | Optional emphasis in én tredjedel                         |
| [Hindi](https://cboard-org.github.io/multilingual-pronunciation/?lang=hi-IN)            | hi-IN  |     8 | Nasal vowels, ज़ and the reading of फूँक मारना            |

The 19 cards in the last five languages come from [Cboard db8dde8](https://github.com/cboard-org/cboard/tree/db8dde87654dbd7095f507891f7da7caef3f39e2/src/translations). We listened to 150 comparisons and selected examples where we heard a difference on at least one tested voice. Each new card identifies the platform where we heard it. We used iOS 27.2 in a simulator and offline Google speech on an Android emulator (API 37). The Hindi original for “to blow” produced no audio in four isolated iOS tests. The trial played successfully. If your voice fails to complete a reading, skip the card or try a different voice.

These examples include optional readings and existing suggestions. A difference alone does not establish which reading is better.

The first eight languages use source labels from [Cboard ebd8663](https://github.com/cboard-org/cboard/tree/ebd8663b08b3fb0678e01ef2c60599bd7f27f162/src/translations). We compared 149 of the original 170 cards using an iOS simulator and Google speech on an Android emulator. We removed 52 cards where we heard no pronunciation change on either tested voice. We kept all 21 Albanian cards because only Android had a matching voice. Both Albanian catalogs used the same voice. Your device may pronounce these words differently.

## Credits

The [artwork list](artwork.csv) identifies each file from the [Cboard symbol collection](https://github.com/cboard-org/cboard/tree/ebd8663b08b3fb0678e01ef2c60599bd7f27f162/public/symbols).

- [Mulberry Symbols](https://mulberrysymbols.org/) by Steve Lee, originally Paxtoncrafts Charitable Trust, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [ARASAAC](https://arasaac.org/terms-of-use) pictograms by Sergio Palao, owned by the Government of Aragón, under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Cboard artwork and translations by [Cboard and its contributors](https://github.com/cboard-org/cboard). The interaction follows the [Russian listening review](https://github.com/cboard-org/russian-pronunciation/).
- Screening references included [LibreOffice dictionaries](https://github.com/LibreOffice/dictionaries), [Ukrainian word stress](https://github.com/lang-uk/ukrainian-word-stress-dictionary), [Wiktionary stress tables](https://github.com/eugenysilin/russian-ukrainian-stress-data) and [Turkish spelling guidance](https://tdk.gov.tr/icerik/yazim-kurallari/duzeltme-isareti/). Adapted Wiktionary stress annotations retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Run locally

Serve this directory with any static HTTP server. There is no build step. When changing a test pair, bump the revision in app.js to keep previous votes separate.
