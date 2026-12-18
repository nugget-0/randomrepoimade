# randomrepoimade — shared code for Nugget games

## nugcodeacc (sign-in for every game)
Add this one line to a game's HTML (before the game's own script):

```html
<script src="https://cdn.jsdelivr.net/gh/nugget-0/randomrepoimade@main/nca.js"></script>
```

Then in the game, wait for the player:

```js
NCA.ready(me => { /* me.name, me.id, me.email, me.role */ startGame(); });
NCA.report('game_score', { score: 123 }); // optional, shows in the admin log
```

- Sign-in page: https://nugget-0.github.io/randomrepoimade/login.html
- Admin panel: https://nugget-0.github.io/randomrepoimade/admin.html
- API: Neon Function `nca` in Neon project `nugcodeacc`
