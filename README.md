# 7063 Warehouse

A 90s-style arcade warehouse that runs in the browser. Friends who type the same passcode end up in the same building, walk round as their own characters, and play pool, Sunk! and beer pong, or put YouTube and eight games on the big screen. Numbered plots are waiting for whatever gets built next.

There is no server. Players are introduced through free public Nostr relays (everything sent there is encrypted), then talk directly.

## Adding something

1. Pick an empty plot on the map (M in the game).
2. Ask your Claude to build it. It should read `CLAUDE.md` first.
3. It makes a branch, builds in `plots/plot-NN.js`, checks it, and opens a pull request.
4. Merge it. The website updates itself a minute or two later.

Take a screenshot in the game to show Claude where you mean: the plot number and position are always in the top right corner.

## Credits

- Pool balls meeting: "Snooker & pool balls" by Caitlin_100 on Freesound, CC0. Hand claps: Freesound recordings from FSD50K, CC0.
- Quiz questions (`engine/quiz-questions.json`): most are from the [Open Trivia Database](https://opentdb.com), tidied and put into British spelling. The file is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- The tunes for the big screen's games (`engine/music/`) were played with [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins, using [SpessaSynth](https://github.com/spessasus/spessasynth_core).
- `vendor/` holds three.js (MIT), nostr-tools (public domain) and the fonts (Open Font License).
- The weight of things in The Tab is worked out by [Rapier](https://rapier.rs) 0.14 by Dimforge (`vendor/rapier`), Apache License 2.0.
- Every game name, character, sign and pattern was made for this game.
- Voice clean-up: RNNoise by Xiph.Org, packed by Jitsi (licence in `engine/voice/LICENSE.txt`)
- The barman's lines in Last Orders (`engine/zom/say/`) are a computer voice, made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). No real person was recorded.
