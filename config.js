/* =====================================================================
   🎁  CUSTOMIZE YOUR SURPRISE HERE
   ---------------------------------------------------------------------
   Everything you see on the website comes from this file.
   - Change any text below (keep the quotes "" around text).
   - PHOTOS: put your pictures in the "photos" folder and update `src`.
     Any size works; portrait (vertical) photos look best.
     If a photo is missing, a pretty placeholder is shown instead.
   - MUSIC: drop an .mp3 into the "music" folder and set `music` below,
     e.g. music: "music/song.mp3". Leave it "" to use the built-in
     music-box "Happy Birthday" melody (no file needed).
   ===================================================================== */

window.BIRTHDAY_CONFIG = {
  friendName: "Kunal",
  fromName: "Your Best Friend",

  music: "",            // e.g. "music/song.mp3"  ("" = built-in melody)
  musicVolume: 0.7,     // 0.0 – 1.0
  fireworkSounds: true, // soft boom/crackle sounds for fireworks

  /* ---------- SCENE 1 · SURPRISE INTRO ---------- */
  intro: {
    eyebrow: "a little something, made just for you",
    line1: "Hey Kunal...",
    line2: "Someone has a little surprise for you ❤️",
    button: "Open Your Surprise",
    hint: "🔊 Turn your sound on for the full experience"
  },

  /* ---------- SCENE 2 · BIRTHDAY CELEBRATION ---------- */
  celebration: {
    eyebrow: "Today, the whole sky is yours",
    line1: "HAPPY",
    line2: "BIRTHDAY",
    name: "KUNAL!",
    subtitle: "The stars came out tonight just to celebrate you ✨",
    tapHint: "Tap anywhere to light up the sky"
  },

  /* ---------- SCENE 3 · OUR FRIENDSHIP ---------- */
  friendship: {
    eyebrow: "Chapter One · How it all began",
    title: "Our Friendship",
    intro: [
      "We met in college as two strangers — just another face in the crowd, another name on the attendance sheet.",
      "Somewhere between the lectures, canteen breaks, last-minute assignments and endless laughter, we gradually became really good friends.",
      "And honestly? My college story would be incomplete without you."
    ],
    reelTitle: "A few frames from our story"
  },

  /* Add / remove as many memories as you like */
  memories: [
    {
      src: "photos/photo1.jpg",
      tag: "Main character energy",
      title: "That Unmistakable Smile",
      caption: "Always bringing the best vibe wherever you go — carefree, genuine, and impossible not to smile around."
    },
    {
      src: "photos/photo2.jpg",
      tag: "MasterChef mode",
      title: "Kitchen Shenanigans",
      caption: "Full chef energy, endless laughs, and turning even a simple cooking session into an unforgettable memory."
    },
    {
      src: "photos/photo3.jpg",
      tag: "College days",
      title: "Partners in Crime",
      caption: "Same society tee, same energy — from college events to random selfies, always side by side through it all."
    },
    {
      src: "photos/photo4.jpg",
      tag: "Brothers by choice",
      title: "Metro Chronicles",
      caption: "Evening metro rides, random mirror selfies, and endless talks — even the commute felt like a memory with you."
    },
    {
      src: "photos/photo5.jpg",
      tag: "The whole squad",
      title: "Memories Forever",
      caption: "Golden campus evenings, the best company, and smiles we'll never forget — here's to all the chapters still ahead."
    }
  ],

  /* ---------- SCENE 4 · PERSONAL MESSAGE ---------- */
  letter: {
    eyebrow: "Chapter Two · From the heart",
    title: "A Letter For You",
    tapHint: "Tap the envelope to open",
    greeting: "Dear Kunal,",
    paragraphs: [
      "Some people enter your life unexpectedly and become an important part of it.",
      "I never knew that meeting someone in college would give me such a wonderful friend.",
      "Kunal, I hope you achieve everything you dream of. Keep smiling, keep growing and never stop being the amazing person you are."
    ],
    closing: "Happy Birthday, Brother! ❤️",
    signature: "— Your Best Friend"
  },

  /* ---------- SCENE 5 · FINAL SURPRISE ---------- */
  finale: {
    eyebrow: "One last thing…",
    title: "Make a Wish",
    hint: "Tap the candles, close your eyes & make a wish",
    button: "Blow the Candles ✦",
    cheers: "Cheers to more memories, crazy moments and endless friendship!",
    final: "Happy Birthday Once Again, Kunal ❤️",
    replay: "Replay the Surprise"
  }
};
