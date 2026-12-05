# Sproutsy Garden — Design

Date: 2026-12-04
Status: approved by the owner, 2026-12-04
App name: **Sproutsy Garden** (chosen by the owner, 2026-12-04)

## 1. Intent and why

This app is three things in one: a personal plant journal, a plant identification tool and a gardening assistant.

**The first users** are the owner and the owner's wife. They have dozens of houseplants, in every room of the house. Today they track watering **by memory**, or they water a plant when it **looks like it's dying**. So the app's first job is to answer **"what needs checking today?"** and stop plants being rescued at the last minute.

**What makes it special** is the **plant growth timeline**. Every plant gets its own dated photo diary, with the plant's age shown above each photo. The owner's words: users should feel they are "building a living collection of memories, not simply maintaining a list of plants." Most plant apps focus on keeping plants alive. This one also shows how much they've grown, which gives people a more personal reason to keep opening it.

**Where it's going:** the household first, then the App Store and Google Play. The owner plans to make money from it later. Basic plant tracking will never be put behind a paywall.

**The feel:** premium, clean and relaxing, not "another complicated gardening app". Natural greens, warm whites and subtle earthy colours. Large, beautiful photos are the stars. Rounded cards, minimal clutter, smooth transitions and simple navigation.

## 2. Goals, non-goals, anti-goals

**Goals**: see §6 for which stage each one lands in.
- A shared household garden, working the way households work in SpendFolio (§5.1).
- Adding plants by **scanning** (our own on-device recogniser) or **manually** (search, browse categories, or a custom name).
- **My Garden:** a photo gallery of every plant, with grid and list views, search, sorting, an indoor/outdoor filter and custom categories (rooms).
- **Plant profiles** with watering history, propagation history, date-stamped notes and a care guide.
- **The growth timeline:** a vertical photo diary, oldest to newest, with the plant's age above each photo, counted from the date the plant was acquired.
- **Smart watering reminders** that ask you to *check* the plant, not to water it blindly.
- **Our own care guide** for each species, gathered from the web and written by us, plus relevant plant tips.
- **Works offline.** Records, watering, notes and saved photos are all available without signal.

**Non-goals for the first version** (planned for later stages, §6): the calendar view, reminders for fertilising, repotting and pruning, plant health status, the side-by-side before & after comparison, the family tree view, garden statistics, the wishlist, seasonal tips, "plant rescue" problem finder, export, bulk import of old camera-roll photos, and the free vs premium split. The data model must not block any of these. In particular, it stores propagation parent links, photos dated in the past, and care tasks other than watering from day one.

**Not planned at all:** sending photos to an outside identification service; paying for an outside plant-data service; social features or sharing outside the household; diagnosing diseases from photos.

**Anti-goals (would make this a failure even if it works)**
- **Feeling complicated.** Every screen does one obvious thing. Advanced features stay out of the way until wanted.
- **Notification spam.** With dozens of plants, one alert per plant would get muted within a week. Send at most one watering notification per person per day.
- **Blind watering.** The app never tells people to water just because a timer ran out. It says "check the soil".
- **Slow setup.** Adding a plant must take about 15 seconds, or adding dozens of existing plants becomes a chore.
- **Losing history.** A lost or broken phone, or an accidental tap, must never lose plants, photos or logs. Deleting anything needs confirmation.
- **Basic tracking behind a paywall.**

## 3. Constraints

- **The household's phones:** the wife has an **iPhone**, the owner has a **Google Pixel**. Both platforms are needed from stage 1.
- **Apple Developer account ($99/year)** is needed before the app can go on the iPhone (TestFlight). The owner enrols as an individual. The Pixel can install test builds directly. The one-time $25 Google Play account is needed only for the store launch.
- **Plant recognition runs on the phone.** No photo is sent anywhere to be identified, and scanning works offline.
- **Care info is ours.** It is gathered from web sources and written in our own words, never copied verbatim, with source links kept. Perenual was ruled out: its free plan bans commercial use, and commercial plans start around $60/month.
- **Training photos must allow commercial use** (CC0 or CC-BY only), because the owner plans to make money from the app.
- **Free tiers while it's just the household.** Photos are compressed before upload, because Supabase's free tier has about 1 GB of file storage. Moving to the paid tier is expected around the store launch.
- **Privacy:** no analytics or tracking code, matching SpendFolio's stance. Nothing personal goes into logs.

## 4. Approaches considered

### 4.1 How the app is built

| Option | Trade-off |
|---|---|
| Expo / React Native | Good for camera, notifications and on-device models, but a new stack for the owner. Nothing can be reused from SpendFolio. |
| **SpendFolio's stack (chosen: builder's call)**: React + TypeScript + Vite + Tailwind, wrapped by Capacitor for Android and iPhone, with Supabase behind it | The owner already runs this stack, its store pipeline and its testing. Proven pieces of SpendFolio can be reused: the household and invite-code system, the offline copy and outbox sync, sign-in, store purchases and legal pages. On-device recognition runs inside the app's web view, the same way SpendFolio's receipt reader runs Tesseract there. |

The earlier draft picked Expo. That changed once SpendFolio turned out to be the owner's own app, and the owner asked for its household model.

### 4.2 How plants are identified and where care info comes from (owner's choice)

| Option | Trade-off |
|---|---|
| Pl@ntNet API + Perenual | Pl@ntNet is free (500 scans/day, commercial use allowed) and knows 87,000 species, but it needs internet and sends photos away. Perenual's free plan bans commercial use, and paid plans start around $60/month. |
| Plant.id | About €0.05 per scan, and the care data is dry numbers. |
| An AI model | Simple, but weaker on look-alike species, and every scan costs something. |
| **Our own (chosen)** | We train our own recogniser and write our own care guide. It's free per scan, works offline, keeps photos private and depends on no one else. It only recognises the species we train it on (about 150–200 common houseplants), and it takes real work to build. |

### 4.3 Where data lives (owner's choice: "a shared household like in SpendFolio")

| Option | Trade-off |
|---|---|
| Only on the phones | No shared garden between an iPhone and a Pixel, and a lost phone loses everything that wasn't exported. |
| **On the phone, with a cloud copy in the household's account (chosen)** | Works offline and stays fast. The household shares one garden, and nothing is lost when a phone is. This is SpendFolio's own model. |

## 5. The design

### 5.1 Accounts and the shared household (modelled on SpendFolio)

- Each person signs in on their own phone with email and password, as in SpendFolio. Sign in with Apple is added only if social sign-ins are added.
- A person's garden belongs to their **household**. Someone on their own has a household of one.
- **Inviting works as in SpendFolio:** the owner of the household creates an invite code (shown as `XXXX-XXXX`, valid 7 days). The other person enters it to join. A household has **up to 4 people**. Members can leave, the owner can remove people, and anyone can rename the household.
- **One difference from SpendFolio, by design:** in SpendFolio each person's records stay their own, and they choose what to share. **Here the whole garden is shared.** Every plant, photo, watering and note belongs to the household, because the household cares for the same plants. Each entry records **who** made it ("Watered by Sam · Dec 3"). *(Builder's call; the owner can overrule it.)*
- **When someone joins** a household and already has plants of their own, they're asked whether to bring those plants into the shared garden or leave them behind. Nothing is ever deleted without asking.
- **Live updates as in SpendFolio:** when one person waters a plant, the other's phone updates within seconds while the app is open, and catches up when it's reopened.
- Row-level security ensures a household can only see its own data.

### 5.2 Offline and sync (modelled on SpendFolio)

- Everything is stored on the phone (IndexedDB) and works without signal: browsing the garden, logging waterings, notes and propagations, and taking photos. Changes wait in an outbox and sync when the phone is back online. Photo uploads wait too.
- Saved photos stay on the phone (cached), so the timeline works offline.
- Changes the cloud keeps refusing are **held on the phone, never silently thrown away**, as in SpendFolio.
- If both people water the same plant before syncing, both waterings are kept. The latest one sets the next check.
- The cloud copy is the backup. A new phone gets everything back by signing in.

### 5.3 Navigation

A bottom tab bar, kept simple:

| Tab | Screen |
|---|---|
| 🏡 Home | Today's checks, plants needing attention, recently added plants and photos, upcoming care |
| 🌿 My Garden | All plants, as a photo gallery |
| 📷 Identify | Scan a plant (raised in the middle, as Scan is in SpendFolio) |
| 📅 Calendar | Care schedule (from stage 5; until then this tab shows the upcoming checks as a simple list) |
| 👤 Profile | Household, notifications, rooms and categories, settings |

### 5.4 Home

```
 Good morning ☀️  · Thu Dec 4
 ───────────────────────────────
 Today: 6 plants to check
 Living room · 4                  [ Watered all ]
   (photo) Monstera     · 2 days late     [💧] [later]
   (photo) Pothos       · due today       [💧] [later]
   ...
 Kitchen · 2                      [ Watered all ]
   ...
 ───────────────────────────────
 Needs attention: 1   ·  Coming up: 3 tomorrow
 Recently added · Recent photos (horizontal strips)
```

- Plants to check are grouped by room, in the household's room order (the walking order of the house).
- Each plant row has **Watered** and **Later**. "Later" offers *Snooze to tomorrow* or *Skip this watering*. Each room has **Watered all**.
- Big photos, with calm spacing.

### 5.5 My Garden

- A gallery of all plants, in **grid** (default, large photos) or **list** view.
- Each **plant card** shows the main photo, name, age in the collection ("Day 94", "1 yr 3 mo"), last watered date, next check date, and a small dot when something needs attention (a check is due or late).
- **Search** by name or species. **Sort** A–Z, oldest first or newest first. **Filter** indoor / outdoor / all, and by category.
- **Categories:** suggested ones are Living Room, Kitchen, Bedroom, Bathroom, Office, Outdoor Garden and Greenhouse. People add, rename, reorder and delete their own. Each category is marked indoor or outdoor, which is how the indoor/outdoor filter works. Each plant has one category. Deleting a category asks where its plants go.
- **Default pictures (owner request, 2026-12-04):** a plant without a photo of its own shows a default picture, an illustration for its type of plant (trailing, succulents & cacti, ferns, palms, flowering…, or a general one for custom names), never a blank. Wherever the default shows, people can **replace it with their own photo** (camera or library). Their photo becomes the plant's main picture and the first photo in its timeline.
- **Archived plants** (gave it away, it died) leave the gallery and Home but keep their history. They're reachable from a filter.

### 5.6 Adding a plant

**By scanning (Identify tab):**
1. Take a photo, or choose one from the library.
2. The on-device recogniser shows its best match with **common name, scientific name and confidence**. If it isn't confident, it shows the **top 3** matches with reference photos.
3. The person confirms one, or taps "None of these" to go to manual entry.
4. Pick a category (the last-used one is preselected) and save. The scanned photo becomes the first photo in the timeline.

**Manually:**
- Search our species list by common or scientific name, **browse plant categories** (e.g. trailing plants, succulents & cacti, ferns, palms, flowering, herbs & edibles), or **type a custom name** (it works without a care guide).
- Add a photo (camera or library), pick a category, save.

**Optional fields** (on the same screen or later): nickname, acquisition date, when it was last watered, watering frequency, notes.

The goal is about 15 seconds per plant.

### 5.7 Plant profile

**Header:** the latest photo (large), the name (scientific name beneath), and four facts:
- Added to garden: December 4, 2026 *(the acquisition date)*
- Age in collection: Day 1
- Last watered: December 4
- Next check: December 11

**Sections** (tabs or stacked cards; the layout is the builder's call):
1. **Timeline:** the growth photo diary (§5.8)
2. **Watering:** history with optional notes, frequency, and a Watered button
3. **Propagation:** §5.10
4. **Notes:** §5.11
5. **Care guide:** §5.12

**Editing:** name, species, category, acquisition date, frequency and cover photo can all be changed. **Archive** keeps everything. **Delete** needs a confirmation that says plainly the photos and history will go, and typing or holding to confirm.

### 5.8 Growth timeline (the headline feature)

- Each plant has a **vertical, chronological photo diary**, oldest at the top ("Day 1") and newest at the bottom. It opens scrolled to the newest photo, with a jump-to-start button.
- **Above each photo** is the plant's age on that photo's date, **counted from the acquisition date, not the upload date.** The acquisition day itself is **Day 1**. Example: bought December 4, next photo December 20 → **"Day 17"**. *(The owner's example said Day 16. Counting the first day as Day 1 makes it 17. Settled when writing the stage 1 plan, and raised with the owner.)*
- **Age format:** "Day N" for the first 90 days. After that "4 months", "1 year 3 months" (with the day count in smaller text). If the acquisition date is approximate (only a month, or only a year), the age is prefixed with "about".
- **Acquisition date:** defaults to the day the plant is added and can always be changed. For an older plant, the person sets it back (exact or approximate), and every age label updates.
- **Photo date:** defaults to when the photo was taken. It's read from the photo itself when chosen from the library, and it can be edited. Photos dated before the acquisition date show "Before it joined your garden".
- Each photo can have a short caption. Photos are never removed without confirmation.
- **Storage:** photos are resized (about 2000 px on the long edge, high-quality JPEG; the photos are the product, so the quality is kept high) and uploaded to the household's private storage. Thumbnails are made for the gallery. Everything is cached on the phone for offline use and fast scrolling.
- **Later (stage 5):** the side-by-side **before & after** comparison of any two photos.

### 5.9 Watering and reminders

**Each plant's schedule**
- **Watering frequency** in days. The species' care guide recommends one ("Recommended: every 7–10 days"), and the person can set any interval. Plants without a care guide default to 7 days.
- `next check = last watered + frequency`.

**Actions**
- **Watered:** logs a watering for today, or for an earlier date. It saves the date automatically and can take an optional note.
- **Snooze** ("soil still wet") → check again tomorrow. Nothing is logged and the frequency doesn't change. Snoozing again tomorrow moves it to the next day, and snoozes never stack.
- **Skip** → skips this watering entirely (for example after rain, for outdoor plants). The next check is one full interval from today. It's recorded in the history as "Skipped".
- The watering history lists waterings and skips, with who and any notes.

**Reminder wording** never says "water now". It says **check**:
- One plant due: *"It's time to check your Monstera! Feel the soil before watering."*
- Several due: *"6 plants are ready for a check. Feel the soil before watering."*

**Notifications**
- **At most one per person per day**, at a time each person chooses (default 9:00 am). Nothing is sent if no plant is due. Each person can turn reminders off.
- **Scheduled on the phone** (local notifications, as the owner asked). They're rescheduled whenever the garden changes or syncs. *Known limit, builder's call:* if the other person watered from their phone and this phone hasn't synced since, the morning count may include that plant. Opening the app syncs and corrects it. Server-sent push can be added later if this bothers them.

**Later (stage 5):** reminders for fertilising, repotting, pruning, propagation checks and general care. They use the same per-plant schedule and the same single daily notification.

### 5.10 Propagation

- Each propagation entry has a **date**, a **method** (water, soil, cutting, division, offset/pup, leaf, air layering, other), notes, and **photos of the process**.
- **Progress:** "Roots developed" (with a date) and "Moved to soil" (with a date). Statuses: started → rooted → potted, or failed.
- **"Add as a new plant"** creates a plant from a successful propagation. It's linked to its parent, and its acquisition date is the propagation date. The parent's profile lists its offspring.
- **Later (stage 5):** the **family tree** view, built from these links.

### 5.11 Notes

- Date-stamped entries with an optional photo and a type: **new leaf, yellowing leaves, repotted, fertilised, pruned, pests, observation**. Each type has a small icon.
- Notes appear in the plant's Notes section. Their dates are editable.

### 5.12 Care guide and plant tips

- **Our own guide for each species the recogniser knows (about 150–200), written once and shipped inside the app (works offline):**

  | Section | Content |
  |---|---|
  | Watering | how often, and how to tell when it needs it |
  | Sunlight | direct, bright indirect, low |
  | Temperature | preferred range (°C and °F) |
  | Humidity | recommended level |
  | Soil | preferred mix |
  | Fertiliser | type and how often |
  | Growth | expected growth rate and size |
  | Propagation | best methods, step by step |
  | Toxicity | to cats, dogs and people |
  | Problems | common pests and diseases, and what symptoms mean |

- **Plant Tips:** each species has 6–10 short, plant-specific tips, some tied to a season (e.g. "Spring is a good time to repot your Monstera"). One tip rotates on the plant's profile, and Home shows a tip for one of the household's own plants. Tips are always about the actual plant, never generic advice. Seasons follow the northern hemisphere (the launch is Canada/US).
- **Who writes it (builder's call):** Claude gathers several reputable sources per species (university extension services, botanical gardens, established horticulture sites) and writes each guide in its own words, with source links kept. Toxicity is checked against the ASPCA's toxic and non-toxic plant lists. Watering advice is checked against at least two sources. The household spot-checks the guides for the plants they own.
- **Species outside our list:** a short Wikipedia summary, clearly labelled as from Wikipedia, plus general care. A note says a full guide isn't available yet.
- A gentle line on every watering section: *"Watering frequency is a guide: soil, light, pot size and season all change what your plant needs."*

### 5.13 On-device plant recognition

- **Scope:** about 150–200 of the most common houseplants. The list is fixed at the start of stage 3 and shared with the care guide.
- **Training data:** CC0 and CC-BY photos only. The leading source is iNaturalist research-grade observations, with Wikimedia Commons and open houseplant datasets as fallbacks. The source, author and licence of every image are recorded, and credits are listed in the app's About screen. A species with too few usable photos is dropped from the recognised list (it can still be added by name).
- **Model:** a small mobile image classifier, fine-tuned from a pretrained base. It's trained off the phone, bundled with the app, and run inside the app's web view with a WebAssembly runtime (e.g. ONNX Runtime Web). That works offline, like SpendFolio's receipt reader.
- **Output:** the top 3 species with confidence scores. Below a confidence threshold, the app says it isn't sure and shows the 3 guesses plus "None of these".
- **Targets:** the right species is in the top 3 for at least 85% of a held-out test set. The model adds no more than about 20 MB to the app, and a scan takes under 2 seconds on a mid-range phone from 2021.
- The model and species list carry a version, so a better model can ship in an app update.

## 6. Build stages

The owner agreed that watering comes first, because that's what the household needs most.

1. **Foundation and watering:** the design system and navigation, sign-in, the shared household, categories (rooms), manual plant entry (species list or custom name, photo), My Garden, the plant profile header, watering (Watered, Snooze, Skip, history, frequency), Home, daily reminders, offline. *This is the version the household starts using.*
2. **Growth timeline and journal:** the photo diary with age labels, acquisition date, notes, and propagation with "Add as a new plant".
3. **Care guide:** the species list, our care write-ups, Plant Tips, recommended frequencies, the Wikipedia fallback.
4. **Identify:** collecting training photos, training the model, the in-app scanner with confidence and top-3 matches.
5. **More:** the calendar, other care reminders, plant health status (healthy / struggling / recovering), before & after, the family tree, statistics, the wishlist, seasonal tips, plant rescue, export.
6. **Store launch:** app name, free vs premium, camera-roll bulk import, legal pages, a security and offline review, store listings, and final iPhone and Android testing.

Stages 3 and 4 share the species list and can run alongside stage 2.

## 7. Left to the builder

- Exact visual design, following the owner's direction in §1. Mockups will be shown before stage 1 is built.
- **Code reuse (builder's call):** a **new, separate repository**. SpendFolio stays untouched. Proven parts of SpendFolio (household and invites, outbox sync, sign-in) are copied over and adapted, not shared as a library.
- **Language (builder's call):** English first. Strings are kept in one place so other languages can be added, as SpendFolio does.
- Database schema, folder structure, the exact species list, model architecture and training settings, within the targets above.
- The wording of in-app text, in the calm, friendly tone described in §1.
