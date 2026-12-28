# A Quiz App

This is my new quiz app built entirely from scratch. This version will be much better than the vibecoded [Knowledge Arena](https://github.com/catlovergg1234/knowledge-arena) as it implements:
 - Usernames
 - More than 4 people joining
 - Rejoining after a game ends
 - Custom sets

## Running This App

Upload this to Render with start command set to `node server.js` and that's it!
Don't configure a build command because Render automatically installs dependencies according to `package.json` and `package-lock.json`

## Usage

### Joining & Leaving
You can join with the join button which was pretty obvious I guess? Well this part is mostly for people with zero UI navigation skills anyway.
You can also join with the link {...your domain name...}/?roomId=YOUR_ROOM_ID. If you want to leave and don't plan on coming back, click the leave button.
If you want to leave for a short period of time, just close the tab but don't click leave. I added this feature so crashes or reloads don't make the game feel unfair.
But since the server can't exactly detect if you reloaded or crashed or you just left, I just decided to keep it like that. 
#### VERY IMPORTANT
If you close the tab the game **will not pause until you come back.** Your ghost that never gets deleted gets 0 points in every question until you come back.
### Sets

The set editor **supports questions with multiple correct answers**.

## Customization

No environment variables are needed but if you want to change the time the program waits at certain points, change `ANSWER_TIME_MS` for the time it waits for answers and `BROADCAST_MS` for the time it waits between questions.
#### !! DO NOT FORGET !!
If you set these variables, make sure they are in milliseconds, not seconds because I personally don't think I can answer any question in 60 milliseconds.
But if you can, go ahead I guess.

## Possible Bugs

- It is possible that score calculation might get confused if you leave without using the leave button because both of your connections will be able to submit an answer.

### For Cool Programmers Who Want To Dig Up The Source Code(or coder wannabes that want to know)

When you first open the website, it automatically creates a client id stored in localStorage. Then the client identifies itself by sending its id.
If somehow this process fails the server will ignore any request you send and you effectively have to set your own id. 
When the game is created, the server sets metadata such as the game state, the host, the players etc. and generates the id.
When someone joins, it adds it to the stored players and checks if it is the first person joining. Then it stores it inside room.players.
After that it notifies everyone with a broadcast.
When the game starts, it sets needed metadata such as scores and begins the main loop of waiting for answers, calculating scores and broadcasting scores until the game ends.
Leave and answer logic are simple too.
Every set is stored as an array of questions, each formatted:

```
{
 q: "The actual question?",
 a: {
  "incorrect answer":false,
  "correct answer": true,
   "other incorrect answer": false
   },
 p: 50
}
