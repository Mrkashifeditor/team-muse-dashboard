# Team Muse Dashboard

Ek page par poori team: har banday ka naam, uska Muse account, connect/login status,
abhi ka process/kaam, har jagah **Chat / Kaam samjhao / Change batao** button,
aur **Muse ↔ Muse** baat karwane ka option. Sirf owner access — username + password.
**Data save hota hai** (`data/db.json` mein), server restart par bhi nahi urta.

## Login save rehta hai — logout nahi hota
- Owner login **180 din** ka persistent session hai (httpOnly cookie). Sessions
  `data/db.json` mein save hote hain, is liye **server restart par bhi logout nahi hota**.
  Sirf aap khud Logout dabayein to session khatam hota hai.
- Har member ke Muse ka **Connect/Login status saved data mein rehta hai** aur kabhi
  auto-expire/logout nahi hota — sirf owner manually Disconnect kare to badalta hai.

## Honest scope (zaroori)
Ye system doosron ke asal Muse accounts mein login **nahi** karta — wo mumkin nahi,
har Muse sirf apne user ka private hota hai, aur kisi ka password yahan manga/store
bhi nahi hota. Members/accounts yahan manage hote hain; unka status/process yahan
update hota hai, ya neeche wale token API se unka Muse/tool khud report kar sakta hai.
Muse-to-Muse threads is system ke andar recorded guftagu hain (owner topic deta hai,
dono taraf ke message yahan aate hain, owner beech mein bol sakta hai, pause/stop kar sakta hai).

## Chalana (local)
```bash
cd team-muse-dashboard-app
npm start          # koi dependency install nahi karni, sirf Node >= 18 chahiye
```
Browser mein `http://localhost:3000` kholein. Pehli dafa apna **username + password**
setup karein (password scrypt hash mein save hota hai, plain kabhi nahi).
Port badalna ho to: `PORT=8080 npm start`

## Hosting par lagana (link se access)
### Render / Railway style Node hosting
1. Is folder ko GitHub repo mein daal kar Render/Railway par "New Web Service" banayein.
2. Build command: (khali / none) — Start command: `npm start`
3. Platform khud `PORT` env deta hai, app use kar leti hai.
4. **Data persistence:** free tiers par disk aksar restart par saaf ho jati hai.
   Render par "Persistent Disk" add karke mount path app ke `data/` folder par rakhein,
   warna data restart par ur sakta hai. Railway par Volume isi tarah `data/` par mount karein.

### VPS (apna server)
```bash
# Node 18+ install karein, phir:
cd team-muse-dashboard-app
PORT=3000 nohup npm start > app.log 2>&1 &
# behtar: pm2 use karein ->  npm i -g pm2 && pm2 start server.js --name team-muse
```
Phir apna domain + HTTPS (Caddy/Nginx reverse proxy) laga dein. Link sirf aap ke paas
rakhein; page username/password ke baghair kuch nahi dikhata.

## Data aur backup
- Sab data ek file mein hai: `data/db.json` (members, tasks, chats, threads, sessions).
- Backup = is file ki copy. Restore = file wapis rakh kar server restart.
- Ship ki gayi zip mein khali fresh state hai — pehli dafa setup aap khud karenge.

## Member status API (process auto-report)
Har member ka ek token hota hai (Edit screen mein dikhta hai). Member ka Muse/tool
apna process is tarah bhej sakta hai:
```bash
curl -X POST https://your-link/api/members/<MEMBER_ID>/status \
  -H "Content-Type: application/json" \
  -H "x-member-token: <TOKEN>" \
  -d '{"process":"Video render kar raha hai","status":"running","connected":true}'
```
Dashboard par wo process foran nazar aayega. Token kisi aur ko na dein; Edit screen
se naya token ban sakta hai.

## Main Muse (sab se upar wala account)
Dashboard ke sab se upar **★ Main Muse** ka card pinned hai — ye team members se alag hai.
- Naam badal sakte hain ("Naam badlo"), Connect/Login status save rehta hai, aur
  **Main Muse se chat** button se owner ↔ Main Muse chat khulti hai (back button ke saath).
- Har member ko stable **number** milta hai (#1, #2, #3…) jo card par dikhta hai aur
  kabhi badalta nahi.
- **Command box:** instruction likhein, target chunein (Number 1 / Number 2 / koi bhi
  member / Sab members) aur type chunein (**Train karo / Videos banao / General kaam**),
  phir "Main Muse ko bhejo" dabayein. Is se:
  1. Main Muse chat mein message save hota hai,
  2. har target member ke card par task/process lag jata hai (Chat button ke saath) aur
     us member ki chat mein "Main Muse: …" message aata hai,
  3. **Dispatch log** mein entry ban jati hai (time, instruction, targets, type) jiska
     status owner badal sakta hai: **sent → acknowledged → done** (task status bhi saath
     badalta hai).
- Quick buttons: "Number 1 ko train karo", "Number 2 ko train karo", "Sab ko videos
  banao" — ye command box pehle se bhar dete hain, aap tafseel likh kar bhej dein.
- API: `POST /api/main/command` body `{"instruction":"...","target":"all"|<memberId>,"type":"train"|"videos"|"general"}`
  (ya `"number":1` se number wala member). `PUT /api/dispatches/<id>` body `{"status":"done"}`.
