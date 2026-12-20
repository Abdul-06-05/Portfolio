# Abdul Rahuman S

[View the portfolio](https://abdul-06-05.github.io/Portfolio/)

A static website built with HTML, CSS and JavaScript. It includes an animated introduction, a skills orbit and interactive demos of Rolemint and StockBill.

## Run locally

Open the project folder in VS Code. Right-click `index.html` and choose **Open with Live Server** if the extension is enabled.

You can also run this command from the project folder if Python is installed.

```sh
python -m http.server 5501 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:5501/) and refresh after editing. Press Ctrl+C in the terminal to stop the server. No build or package installation is required.

## Find the right file

| To edit | Open |
| --- | --- |
| Page content, project descriptions and links | `index.html` |
| Shared styles and theme colors | `css/style.css`, `css/layout.css`, `css/dark-mode.css` |
| Navigation and theme switch | `css/navigation.css`, `js/main.js` |
| Opening animation and portrait movement | `css/intro.css`, `css/portrait.css`, `js/intro.js`, `js/portrait.js` |
| Keyframes, motion preferences and scroll effects | `css/animations.css`, `js/preferences.js`, `js/animations.js` |
| Biography, timeline, skill icons and orbit | `css/about.css`, `css/skills.css`, `js/skills.js` |
| Project previews, tours and sample data | `css/projects.css`, `js/projects.js`, `js/demos.js` |
| Contact form and shared controls | `css/contact.css`, `css/interactions.css`, `js/contact.js` |
| Mobile behavior | `css/responsive.css` and the media queries in each component stylesheet |
| Images, icons, project screenshots and résumé | `assets/images/`, `assets/icons/`, `assets/projects/`, `assets/resume/` |

Keep the stylesheet links in order. The preferences script runs before the first paint, and the other scripts run after HTML parsing. The site uses relative URLs so it works under the GitHub Pages project path.

## Before publishing

- Check the introduction, skip and replay controls, both themes and reduced motion.
- Test navigation, the skills filters, the orbit and both project demos at phone and desktop widths.
- Verify the résumé download and review the contact links. Email and WhatsApp open drafts for visitors to send themselves.
- Publish the root files and the entire `assets`, `css` and `js` folders together. Keep the folder structure when extracting a ZIP.

The original Devicon attribution is in [assets/icons/LICENSE.txt](assets/icons/LICENSE.txt).
