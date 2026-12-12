---
title: "Viva la Vowel: watching vowels move in a browser"
date: 2026-12-06
lang: en
summary: What the dot on the vowel chart means, how to try it, and where it goes wrong.
draft: false
tags: [apps, vowels, formants]
image: /images/thumbs/viva-la-vowel.jpg
---

[Viva la Vowel](/apps/viva-la-vowel/) is a small web app that listens to a voice and shows, a hundred times a second, where the vowel sits in the vowel space. Open it, pick one of the sample clips or press *Record from mic*, and a dot starts to travel across the chart.

![Viva la Vowel in a browser](/images/viva-la-vowel.jpg)

## What you are looking at

- **The dot** is the first two formants, F1 and F2. A solid dot is a confident estimate; a faint one is not.
- **The pale regions** are average vowels of American English speakers, from the measurements of Hillenbrand, Getty, Clark and Wheeler (1995).
- **The side view of the vocal tract** is an illustration that would produce the same F1 and F2. It is not a picture of your tongue.
- **3D** lays the chart on the floor and shows F3 as height.

## Where it goes wrong

The formants are estimates from a mathematical model of the sound (linear prediction), not measurements of the mouth. They are least reliable for high-pitched voices, for example a soprano singing high notes, for nasal sounds, and for quiet or noisy recordings. The app shows its own uncertainty: when the dot fades, trust it less.

## Privacy

Everything runs in your browser. Your audio is not uploaded anywhere.
