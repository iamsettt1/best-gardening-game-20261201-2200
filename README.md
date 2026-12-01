# Sunpatch Hollow — a pocket garden sim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/iamsettt1/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/iamsettt1/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Sunpatch Hollow** is a complete gardening game that runs offline in a desktop browser from its own files — no build step, no network. Plant six original crops in 24 plots across 6 beds, water them with your can, and harvest them before the season turns.

## How to play

- **Plant:** click a seed packet in the left sidebar, then click a plot with the Hand (key `1`).
- **Water:** pick up the Watering Can (key `2`) and click a plot. Watered crops grow overnight; dry soil stalls growth. Refill the can at the pond tap (key `R`).
- **Harvest:** ripe crops (marked RIPE) are picked with the Hand. The basket auto-sells at day end.
- **Seasons:** each season lasts 10 days and names a **star crop** that pays double at harvest — plant it early, or take fast radishes now.
- **Crops:** Ember Radish (2d), Moonleaf Lettuce (3d), Sunroot Carrot (4d), Lantern Tomato (5d), Dewberry (6d, regrows), Hollow Pumpkin (7d, the star of Sunhigh).
- **End the day** with the End Day button or key `N`. Rain waters every bed for free; sunny days dry the soil faster.
- **Tools:** `1` Hand · `2` Watering Can · `3` Trowel (clear a plot) · `4` Compost (+1 growth stage). `P` pause · `M` mute · `B` buy a seed packet.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot scenes: `?shot=start` (Springbloom day 1), `?shot=grow` (Sunhigh day 4), `?shot=harvest` (Leaffall day 8), `?shot=season` (Frostfall festival).

## Entry

Built for the make.fun bounty [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200). Referral code: `9j3w1sg2`.

License: MIT.
