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



##### *26 December, afternoon*

###### \~ What I did

* Added three looks: elegant, soft and luxe. The app remembers the one I choose
* Made a new dashboard with a greeting, a weather icon and the best outfit shown large
* Added a statistics page. I have 75 pieces, and they make 4,068 possible outfits before coats and bags
* Added a packing list that plans an outfit for each day of your trip
* Changed the category of my sport jacket and gave one top a better name
* There are 135 tests now, and all of them are passing



###### \~ What I like most

I like the statistics and the packing list the most.



###### \~ What I noticed

* The generator put a jacket under another jacket, because my sport jacket was saved as a top. I changed it to outerwear and added a T-shirt with long sleeves.
* I planned 5 days in Dubai. I need only 8 pieces and no coat, because the list uses the same skirt, shoes and bag again.

###### \~ Decisions

* The packing list looks at the temperature and not at the month, because December is warm in some cities.
* A trip can have 7 days at most and must start in the next 9 days, because the forecast does not reach further.

###### \~ How I used AI

Claude wrote some of the codes, I did the tests for the same features. Also I chose the features and the looks, added the clothes and tested everything on my computer.

###### \~ Next

* Do a final check and submit my project
* If I had more time, I would add a weekly plan



##### *27 December, the final day*

###### \~ What I did

* Checked the live site one last time on my phone and on my laptop, and everything works well

###### \~ What I learned

* The database needs its own rules, so only I can change my clothes
* A generator is only as good as its data. The black dress came first for an evening out only after I added better shoes, coat and a bag
* My computer and the live site share one database, so new code must go online quickly

###### \~ What was the hardest

Understanding how the outfit generator gives points: 50 for weather, 30 for occasion and 20 for colors.

###### \~ What I am most proud of

* The statistics page: 75 pieces and 4,068 possible outfits
* The outfits really look like something I would wear

###### \~ How I used AI

On this chapter I didn’t really used AI.

###### \~ Next

* Submit the project
* Later I would like to add a weekly plan, and let everyone have their own wardrobe
