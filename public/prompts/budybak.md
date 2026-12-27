Build an interactive Indonesian party game web app inspired by Gartic.io called "GARTIC AI: TEBAK GAMBAR NYELENEH", powered by the Gemini API (`@google/genai`).

CORE CONCEPT (AI AS THE AUTOMATIC DRAWER):
- Unlike classic Gartic where a human draws, the AI System automatically acts as the Drawer and Game Master. No human draws.
- In every round, the system picks a funny, absurd, Indonesian-context phrase (2-3 words, e.g., "Powerbank Tidur", "Keyboard Berjalan", "Dompet Menangis", "Ayam Wisuda", "Kucing Skripsi", "Otak Buffering", "Sinyal Hilang") and generates a hilarious, expressive 2D/3D cartoon illustration of it WITHOUT any text inside the image.
- Include a "Pre-Generate Rounds" button in the Lobby (e.g., 5 or 8 rounds) with a progress bar so all AI images and secret answers are ready before the game starts—ensuring ZERO awkward loading delays during live gameplay.

GARTIC.IO-STYLE GAMEPLAY MECHANICS:
1. Classic 3-Column Gartic Layout (Vibrant, clean, high-contrast UI):
   - LEFT PANEL (Leaderboard): List of players with their number (#1, #2, etc.), avatar/emoji, live score, and a green checkmark badge once they guess correctly in the current round.
   - CENTER PANEL (AI Canvas & Hints):
     * Top bar: Round indicator, Countdown Timer (60s) with animated progress bar, and Gartic-style Letter Blanks (e.g., `_ _ _ _ _ _ _ _ _   _ _ _ _ _`).
     * Progressive Hint System: Automatically reveal 1-2 random letters every 15 seconds (just like Gartic) + a manual "Buka 1 Huruf" button.
     * Main Canvas: Displays the AI-generated absurd image cleanly.
   - RIGHT PANEL (Live Guess & Chat Feed):
     * Scrolling feed showing all player guesses in real time.
     * Fast input box at the bottom supporting numbered player format (e.g., typing `#1 powerbank tidur` automatically attributes the guess to Player #1) OR quick-clicking a player pill then typing their guess.
2. Smart Guess Validation & Speed Scoring (Gartic Rules):
   - Use fast fuzzy matching + Gemini semantic check to evaluate guesses:
     * EXACT / SEMANTICALLY CORRECT: Award speed-based points (1st correct = +100 pts, 2nd = +80 pts, 3rd = +60 pts, others = +40 pts). Hide the actual correct word in the chat feed (show "✅ [Nama] berhasil menebak!" in green) so it doesn't spoil other players!
     * CLOSE GUESS: Show a yellow "🔥 [Nama] hampir benar!" indicator in the feed.
     * WRONG / ABSURD GUESS: Show normally in the chat feed so everyone can laugh at the wild guesses.
   - Round ends automatically when the timer hits 0 OR when all players have guessed correctly.
3. Round Reveal & Finale:
   - Between rounds (5-second reveal modal or "Lanjut Ronde" button): Reveal the full secret answer, show who guessed fastest, and display a 1-sentence witty Indonesian AI comment roasting the funniest wrong guess from that round.
   - End of Game: Gartic-style Podium (1st, 2nd, 3rd) with confetti animation and a "Main Lagi" button.
   - Include subtle Web Audio API sound effects (ticking timer, green ding for correct guess, yellow blip for close guess, round end buzzer, victory fanfare) with a Mute toggle.

LOBBY SCREEN:
- Add/remove players easily (auto-assigned #1, #2, #3...).
- Choose theme pack: "Random Ternyeleneh", "Derita Anak Kos & Kuliah", or "Plesetan Benda Sehari-hari".
- Choose number of rounds (3, 5, 8) and round timer (45s, 60s, 90s).
