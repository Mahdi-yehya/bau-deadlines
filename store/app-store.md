# noodle on the App Store

Draft, 20 December 2026. Nothing here has been submitted.

## Name (up to 30 characters)

```name
noodle: course deadlines
```

## Subtitle (up to 30 characters)

```subtitle
Exams, files and reminders
```

## Promotional text (up to 170 characters, can change without a new version)

```promo
See what’s due tonight, when your exams are and what your doctors posted. Made by a student, for students at Beirut Arab University.
```

## Keywords (up to 100 bytes, no app, company or university names)

```keywords
student,university,assignment,homework,planner,semester,study,grades,schedule,college,campus,due
```

## Description (up to 4000 characters)

```description
noodle shows Beirut Arab University students what’s due, when exams are and what’s new in their courses.

TODAY
Your next deadline comes first. Below it are your exams, newly posted grades and everything coming up. Tick things off as you finish them.

EXAM DATES
When a doctor announces an exam, noodle reads the date from the post and puts it on your Today screen. Tap it to check the original post.

FROM YOUR DOCTORS
If you turn it on, AI reads new announcements and lists quizzes, hand-ins, cancelled or moved classes and things to bring. Each one shows the doctor’s own sentence, and nothing becomes a reminder until you add it. AI can misread a post, so check the sentence first.

REMINDERS
Choose the evening before, 6 PM on the day, three hours before, or all three. noodle can also tell you about new material and posted grades. Your device decides when apps may check for news in the background, so those alerts can arrive late.

YOUR COURSES
Open slides, files, pages and announcements inside the app. Files you’ve opened stay on your device, so you can read them offline. Search all your courses at once.

MY PLAN
Pick your major, mark the courses you’ve passed, and see what you can take next semester and what each course needs first. If a major’s full plan isn’t published, it isn’t listed. Always check your plan with your advisor before you register.

ASK NOODLE
An AI helper that knows your deadlines, exams and plan. Ask it to plan your week or tell you what’s due before Monday. It’s optional, it asks before anything is sent, and it can make mistakes, so check important dates. There’s a daily limit on questions.

YOUR DATA
You sign in on the university’s own page. noodle never sees your password. No ads and no tracking. You can delete everything from Settings.

You need a Beirut Arab University Moodle account. No account? Tap “See a demo” to look around with made-up courses.

noodle is made by a student. It isn’t an official app of Beirut Arab University or Moodle.
```

## Links

- Privacy policy: https://noodle-app.pages.dev/privacy/
- Support: https://noodle-app.pages.dev/privacy/#contact (has the contact email)

## Other fields

- Category: Education. Second category: Productivity.
- Price: free. No in-app purchases.
- Copyright: 2026, then your legal name. Apple adds the © sign.

## Notes for Apple’s reviewers

```review
noodle is an unofficial app for Beirut Arab University (BAU) students. It shows a student their own course information from BAU Moodle, read-only, after they sign in on BAU’s own page.

NO LOGIN NEEDED TO REVIEW: on the first screen, tap “See a demo”. It shows the app’s screens with made-up courses. We can’t give you a BAU account, because BAU accounts belong to real students.

In the demo:
- Ask noodle gives sample answers and sends nothing. With a BAU login, questions go through our server to an AI service (Anthropic), only after the student agrees on the “Before you ask” screen.
- “From your doctors” on Today shows sample results. With a BAU login, reading announcements is off until the student taps “Turn on” during the setup, on a screen that says the text goes to an AI service.
- Course files are sample PDFs made on the device.
- Reminders are local notifications.

To leave the demo: Settings, then “Leave the demo”. Privacy details are in Settings, under “Your data”.
```

## App privacy answers (draft, check against Apple’s form)

Apple counts data as collected when it leaves the device and is kept longer than needed to answer. Four types, all with the same answers: App Functionality only, linked to the user (the careful answer), not used for tracking.

| Data type | What it covers |
|---|---|
| Other User Content | Questions to Ask noodle and the course information sent with them, and announcements if the student turns on Read announcements. The AI company keeps them up to 30 days, longer in some cases |
| User ID | The Moodle user number, kept up to two days for the daily limits |
| Device ID | The random number Expo gets for this copy of noodle when it checks for updates |
| Other Diagnostic Data | The server's technical logs (IP address and time), up to 7 days |

## Age rating

Answer the questions truthfully in the form. Expect to be asked about web access: links to outside sites open in a browser sheet inside the app.

## Pictures

- `iphone-6.9/`: six JPEGs, 1320 x 2868. Apple scales them for smaller iPhones.
- `ipad-13/`: six JPEGs, 2064 x 2752. Required because noodle runs on iPad. Apple scales them for smaller iPads.

All show the demo, so no real student data. Remake both sets with `store/make.sh`.
The iPad screens were taken in Expo Go, so its name in the status bar and the window corner are covered up.
