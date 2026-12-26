# StyleSync – Smart Wardrobe & Outfit Planner

StyleSync keeps your clothes in one place and suggests outfits for today's weather and your occasion. It also explains why it chose each outfit.

**Live site:** https://stylesync-georgina.netlify.app

Made by Georgina Aleksovska for Internet Programming, UACS 2026.

## What I did
I wrote the project idea and proposal, set up GitHub, Netlify and Supabase, added the clothes, tested the app on the live site, and added my own color rule (brown and purple clash).

## What it does

- **Dashboard:** today's weather and the two best casual outfits for it
- **Wardrobe:** all clothes with photos, filters and sorting, and a page for each item where the owner can edit or delete it
- **Outfits:** suggestions for an occasion and the weather, with points and reasons
- **Weather:** the current weather for a city you choose
- **Favorites:** save outfits, look at them later and remove them
- **Statistics:** the wardrobe in numbers, and what each occasion still needs
- **Packing list:** an outfit for each day of a trip, from the real forecast, and one list of what to pack
- **Three looks:** elegant, soft or luxe, to fit your mood
- **Login:** everyone can look around, but only the owner can add, edit and delete clothes, and save favorites

## How the outfit generator works

The code is in `src/app/outfits/engine`. It is made of small functions, and each group has its own tests.

1. **Filter:** keep the clothes that fit the season and the temperature.
2. **Check:** if something is missing, for example shoes, tell the user what.
3. **Combine:** make every outfit from a top and a bottom, or a dress, with shoes. Below 15°C, add a coat or jacket.
4. **Remove clashes:** drop outfits with colors that clash, such as red and pink, unless nothing else is left.
5. **Score:** give each outfit up to 100 points.
6. **Pick:** show the best ones, with a different top or dress each time when possible.
7. **Add a bag:** choose one that is marked for the season and the occasion and goes with the colors. It doesn't change the points.

| Part     | Points | What it checks                                                                       |
| -------- | ------ | ------------------------------------------------------------------------------------ |
| Weather  | 50     | Is each piece warm enough, but not too warm? In rain, are coat and shoes waterproof? |
| Occasion | 30     | How many pieces are marked for this occasion?                                        |
| Colors   | 20     | Do the colors go together, without too many strong ones?                             |

## Built with

- **Angular 22** and **TypeScript**, with signals and Signal Forms
- **Supabase** for the database, photos and login
- **Open-Meteo** for the weather and city search
- **Vitest** for the tests
- **Netlify** for hosting

## Data

There are two tables, created by `supabase/schema.sql`. The rules for who may change them are in `supabase/login.sql` and `supabase/edit-and-delete.sql`. `supabase/sport-occasion.sql` adds sport as an occasion.

- `clothing_items`: name, category, color, seasons, occasions, style, warmth (1 to 5), waterproof and photo
- `favorite_outfits`: name, occasion and the ids of the clothes in the outfit

The database itself checks who is logged in, so the rules also hold for someone who goes around the website. The Supabase key in `src/app/shared/supabase.ts` is a publishable key, which is meant to be public.

The clothes in the app are my own. Many of the photos are from shops.

## Run it on your computer

You need Node.js and npm.

```bash
npm install
npm start
```

Then open http://localhost:4200. To run the tests:

```bash
npm test
```

## What it can't do yet

- There is only one owner. Other people can look around, but they can't make their own wardrobe.
- The Outfits page uses the weather at this moment, not the forecast for later in the day.
- There is no weekly plan yet. That would be the next feature.
## How I used AI

I used **Claude** through the whole project:

- Because i wrote most of the code, Claude was helping me a lot with the tests and the database rules, Claude also helped me with some of the codes when i got stuck.
- It explained the steps and helped me fix problems.
- It helped me write this README.


`AGENTS.md` has the instructions the AI had to follow. `DEVLOG.md` shows how the project was made day by day.
