##### *23 December 2026*



###### \~ What I worked on

* Created the Angular project and added the pages, routes and menu
* Put the code on GitHub and deployed the site on Netlify
* Created the Supabase database and a folder for photos
* Added the wardrobe page with filters, the item page and the form for adding clothes
* Tested it by adding my first item, a black dress

###### \~ Decisions

* Signal Forms instead of the reactive forms in my proposal.
* No login, because I will do that tomorrow. The downside is that any visitor can add clothes.
* Added warmth and waterproof to each item, because I wanted every outfit to have its own reasons.

###### \~ How I used AI

* Claude wrote the first version of the code, the tests and the database rules.
* I ran it, tested it, read which files Claude can give me solutions.

###### \~ Problems

* Netlify made my site Private at first. I fixed it by making it public.

###### \~ Next

* Add more of my clothes and decide the rules for the outfit generator, add login.



##### *24 December*

###### \~ What I did

* Start development log
* Write first development log entries
* Add weather rules for the outfit generator
* Add color rules for the outfit generator
* Build outfit combinations and find missing categories
* Score outfits and suggest the best ones
* Let only the owner change the wardrobe
* Add login page and protect the item form
* Add outfit card with photos, points and reasons
* Suggest outfits for an occasion and the weather
* Load current weather and search for a city
* Use the real weather for outfit suggestions
* Move outfit photos into a shared component
* Save, view and remove favorite outfits
* Move the missing clothes message into a shared component
* Show weather and recommended outfits on the dashboard
* Treat brown and purple as clashing colors
* Added 11 clothes to my wardrobe, so now I have 16
* Put the new version online and tested it

###### \~ What was hard

The hardest things today were the outfit generator and the login. I also had problems with matching the outfits.

###### \~ What surprised me

I was surprised that the app chose jeans over a stunning black dress.

###### \~ What I am most proud of

I'm most proud of the weather. You can add your city, and it tells you how cold or warm it is and suggests outfits.

###### \~ My own decision

I made brown and purple clash. I don't like purple, and I don't really experiment with colors.

###### \~ How I used AI

I used AI (Claude) to do the tests, AI helped me and explained few steps, while I added the clothes, tested the app and chose the color rule.



##### *25 December, afternoon*

###### \~ What I did

* Replaced the default README with my own
* Added more clothes to my wardrobe, so now I have 36
* Tested the live site on my phone and with only the keyboard, and everything worked
* Changed the default Angular icon to a hanger and added a page description
* Checked the project for unused code and tidied the formatting
* Added Edit and Delete buttons for clothes, only for the owner
* Added a matching bag to each outfit
* There are 107 tests now, and all of them pass

###### \~ What I noticed

Yesterday the black dress was only third for an evening out. Today it is first with 92 points, together with the Black Heels and the trench coat. The points did not change, only the clothes did.

Some of my clothes never appeared in the outfits. Clothes that are not marked for winter are left out in December, and bags were not used at all. That is why the generator now adds a bag.

###### \~ Decisions

* I kept the points at 50 for weather, 30 for occasion and 20 for colors, because the results are good now.
* I kept the season rule, because a summer dress in December would be a bad suggestion.
* The bag does not change the points, because they are about the clothes. Each outfit gets a different bag when possible.
* The app asks before it deletes an item, because a deleted item cannot be brought back.

###### \~ How I used AI

Claude helped me with the tests in this project so far, including today's new features. It also made the icon. I chose what to add, ran the database script, tested everything with my own clothes and checked the texts.



##### *26 December, 3am*

###### \~ What I did

* Added sport as a new occasion, in the app and in the database
* Added a button that shows more outfits
* The generator now prefers clothes that were not in an earlier outfit
* Added sport clothes to my wardrobe, such as leggings, sneakers and even a sport bag
* Checked everything on the live site. All 111 tests pass

###### \~ Why

I have many clothes, but I saw only a few of them in the outfits. The page showed only 3 outfits, and the same shoes and coat could win every time. Now I can see more outfits with more of my clothes.

###### \~ What I learned

My computer and the live site use the same database. When I save something new, like sport, the live site needs the new code too, so I pushed it right away.

###### \~ Result

My first sport outfit got 97 of 100 points: a black sport jacket, pink leggings, white sneakers, a beige jacket and a sport bag.

###### \~ How I used AI

Claude wrote the code and the tests for the first feature. I had the ideas, ran the database script, added the clothes and tested it.

###### \~ Next

* Do a final check and submit the project

