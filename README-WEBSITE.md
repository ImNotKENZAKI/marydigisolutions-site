# Mary Digi Solutions website

The homepage (`index.html`) and its images/videos in `img/` use the CEO-provided `MDS-Website-2 (1).zip` design. All original homepage sections, packages, team profiles, animations, theme switching, and the booking link are retained.

## Contact options

- Book a call: `https://api.leadconnectorhq.com/widget/booking/N5j32786BcM7PsuS5sHm`
- Send an inquiry: the inline GoHighLevel form at `#inquiry`, using `https://api.leadconnectorhq.com/widget/form/jSrs7tPLUu0ztOZYR77C`
- The existing `contact.html` page uses the same inquiry form, so older links still reach the current form.

The official `https://link.msgsndr.com/js/form_embed.js` script automatically sizes the form. A direct form link remains available if the embed cannot load. The existing GHL chat widget is retained.

## Hosting

This is a static website with no build step. Publish the repository root with `index.html` at the root. Keep `CNAME`, legal pages, other existing pages, and redirect folders in place. The custom domain is `marydigisolutions.com`.

Check the homepage on desktop and mobile, open a service and team profile, switch themes, and confirm the inquiry form and booking link load. Submit a test inquiry only when you intend to create a real record in GHL; the form owns validation, submission, and its confirmation flow.
