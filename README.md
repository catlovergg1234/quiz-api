# A QUIZ APP

This is my new quiz app built entirely from scratch. This version will be much better than the vipecoded [Knowledge Arena](https://github.com/catlovergg1234/knowledge-arena) as it implements:
 - Usernames
 - More than 4 people joining
 - Rejoining after a game ends
 - Custom sets

## RUNNING THIS APP

Upload this to render with start command set to `node server.js` and that's it!
Don't configure a build command because Render automatically installs dependencies according to `package.json` and `package-lock.json`

## CUSTOMIZATION

No environment variables are needed but if you want to change the time the program waits at certain points, change ANSWER_TIME_MS for the time it waits for answers and BROADCAST_MS for the time it waits between quesitons.
#### !! DO NOT FORGET !!
If you set these variables, make sure they are in milliseconds, not seconds because I personally don't think i can answer any question in 60 milliseconds.
But if you can, go ahead I guess.
