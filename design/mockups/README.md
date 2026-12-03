# Project mockups

Six of the nine images in the Projects section are original interface mockups, drawn in HTML and CSS for this portfolio. The third image in each carousel is a licensed stock photograph, credited in the main README. They are not screenshots of the applications, and every name, score, ticket number and card holder in them is invented.

| File | Project | Shows |
| --- | --- | --- |
| `campusaccesscard-1-card.html` | CampusAccessCard | A student access card, with a fictional holder and barcode |
| `campusaccesscard-2-manage.html` | CampusAccessCard | The card management screen, with active, pending and revoked cards |
| `elixs-1-report-card.html` | ELIXS | A terminal report sheet with subject scores, grades and a term average |
| `elixs-2-results.html` | ELIXS | A results table with continuous assessment, exam scores, totals and class averages |
| `campusflow-1-dashboard.html` | CampusFlow | A support overview with ticket counts, a weekly chart and an SLA gauge |
| `campusflow-2-tickets.html` | CampusFlow | A ticket list ranked by computed priority, with status and assignee |

`_shared.css` holds the palette, type scale and components shared by all six.

## Rebuilding the images

Each mockup is a fixed 1800 x 1125 canvas, which is 16:10, the shape of the card art it fills.

1. Serve the repository locally: `npm run dev`.
2. Open a mockup in the browser, for example `http://localhost:5181/design/mockups/elixs-2-results.html`.
3. Screenshot the 1800 x 1125 viewport at a device pixel ratio of 1.
4. Resize to 1600 x 1000 and export both a WebP (quality 80) and a JPEG fallback into `assets/img/projects/`.

Any headless browser works; the site itself needs no build step and no dependencies.

## Notes

- The portrait slot on the student card uses a silhouette, not a face.
- No real student, school, ticket or staff record appears anywhere in these files.
- ELIXS is private. The mockups describe its public purpose only and show no source, data or repository.
