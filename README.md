# Be with me

A small phone web app that sends a gentle alert.
This repository holds no private details. Keep it that way.

## Put it on GitHub Pages
1. Sign in at github.com. Create a **new public repository** with a vague name, such as `little-notes`.
2. Choose **Add file > Upload files**. Drag in the files from inside the unzipped folder (not the folder itself), then **Commit changes**.
3. Go to **Settings > Pages**. Under Source pick **Deploy from a branch**, then branch **main**, folder **/ (root)**, and **Save**.
4. Wait a few minutes and refresh. Your link looks like `https://USERNAME.github.io/little-notes/`.

## Make the private link
Add this to the end of your link, with your own values:

`#t=YOUR_TOPIC&w=YOUR_NUMBER`

The number is country code then number, digits only. Never put either value in the repository.

## Set up your iPhone
1. Install **ntfy**, allow notifications, tap **+** and subscribe to your topic on ntfy.sh.
2. Settings > Notifications > ntfy: allow sounds, and Time Sensitive if shown.
3. Settings > Focus > Do Not Disturb (and Sleep) > Apps: allow **ntfy**.

## Test before she gets it
Open your private link on your own phone or computer.
- [ ] "She opened the app" arrives (at most once every 10 minutes)
- [ ] Text, Call and Space each send and show "Sent. He's with you."
- [ ] "I need you" arrives with one tap
- [ ] Alerts arrive with the iPhone locked, and with Do Not Disturb and Sleep on
- [ ] In airplane mode you see "Not sent yet", and Try again works afterwards
- [ ] "WhatsApp him myself" opens your chat with the message filled in
- [ ] On Android, the home screen icon opens full screen and still sends

## Send her this
> 1. Open this link in **Chrome**: (private link)
> 2. Tap **⋮**, then **Add to Home screen** (or **Install app**).
> 3. Tap the heart whenever you want me. "I need you" sends in one tap.
> 4. I get a quiet note when you open it.
> 5. If it says it isn't set up, open my link again.

## Updating
Upload the changed files again and raise the number in `sw.js` (for example `bwm-v6` to `bwm-v7`). The app shows changes the second time it opens.

## Good to know
Alerts need internet and can be missed. Agree what she does if you don't reply. In danger, call emergency services (112 in India).
